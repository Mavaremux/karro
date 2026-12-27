"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { obtenerLimitesCuenta } from "@/lib/constants";
import { obtenerMiPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { mensajeLimite } from "@/lib/utils";
import { columnasExtra, edicionSchema } from "@/lib/validators";

/** Sesión e id verificados en el servidor: una Server Action es un endpoint público. */
async function preparar(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/mis-autos");
  return { supabase, userId: user.id, idValido: z.uuid().safeParse(id).success };
}

export async function marcarVendido(id: string): Promise<string | null> {
  const { supabase, userId, idValido } = await preparar(id);
  const fallo = "No se pudo marcar como vendido. Reintenta.";
  if (!idValido) return fallo;

  // Filtro por dueño además de RLS. select() confirma que una fila cambió.
  const { data, error } = await supabase
    .from("vehiculos")
    .update({ estado: "vendido" })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error || data.length === 0) return fallo;
  revalidatePath("/", "layout");
  return null;
}

export async function eliminarVehiculo(id: string): Promise<string | null> {
  const { supabase, userId, idValido } = await preparar(id);
  const fallo = "No se pudo eliminar. Reintenta.";
  if (!idValido) return fallo;

  const { data, error } = await supabase
    .from("vehiculos")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error || data.length === 0) return fallo;
  revalidatePath("/", "layout");
  return null;
}

export async function actualizarVehiculo(id: string, datos: unknown): Promise<string | null> {
  const { supabase, userId, idValido } = await preparar(id);
  const fallo = "No se pudieron guardar los cambios. Reintenta.";
  if (!idValido) return fallo;

  const cambios = edicionSchema.safeParse(datos);
  if (!cambios.success) return cambios.error.issues[0].message;
  const v = cambios.data;

  // El tope sale del tipo de cuenta real. Quien ya tenía más fotos las conserva, pero no suma.
  if (v.imagenes) {
    const [perfil, { data: actual, error }] = await Promise.all([
      obtenerMiPerfil(),
      supabase
        .from("vehiculos")
        .select("imagenes")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle<{ imagenes: string[] }>(),
    ]);
    if (error || !actual || perfil === undefined) return fallo;
    const { maxFotos } = obtenerLimitesCuenta(perfil?.tipo);
    if (v.imagenes.length > Math.max(maxFotos, actual.imagenes.length)) {
      return `Máximo ${maxFotos} fotos permitidas`;
    }
  }

  const { data, error } = await supabase
    .from("vehiculos")
    .update({
      precio_usd: v.precio_usd,
      km: v.km ?? null,
      transmision: v.transmision ?? null,
      combustible: v.combustible ?? null,
      ciudad: v.ciudad,
      descripcion: v.descripcion?.trim() || null,
      whatsapp: v.whatsapp,
      ...columnasExtra(v),
      ...(v.imagenes && { imagenes: v.imagenes }),
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error || data.length === 0) {
    if (error) console.error("Editar:", error.code, error.message);
    return (error && mensajeLimite(error)) ?? fallo;
  }
  // Con "layout" cubre /, /mis-autos, /perfil y /autos/[id].
  revalidatePath("/", "layout");
  redirect(`/autos/${id}`);
}
