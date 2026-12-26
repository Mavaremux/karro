"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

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
