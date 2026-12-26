"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { perfilSchema } from "@/lib/validators";

export type ResultadoPerfil = { ok: true } | { ok: false; error: string };

export async function actualizarPerfil(datos: unknown): Promise<ResultadoPerfil> {
  const user = await getUsuario();
  if (!user) redirect("/login?next=/perfil");

  const perfil = perfilSchema.safeParse(datos);
  if (!perfil.success) return { ok: false, error: perfil.error.issues[0].message };

  // Solo estas cuatro columnas: tipo, correo y teléfono no se tocan desde aquí.
  const cambios = {
    nombre_publico: perfil.data.nombre_publico,
    bio: perfil.data.bio,
    avatar_url: perfil.data.avatar_url,
    banner_url: perfil.data.banner_url,
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .update(cambios)
    .eq("id", user.id)
    .select("id");

  // Sin fila (cuenta anterior al trigger de registro): se crea. No se usa upsert
  // porque exigiría permiso para actualizar "id".
  const fallo =
    error ??
    (data.length === 0
      ? (await supabase.from("perfiles").insert({ id: user.id, ...cambios })).error
      : null);

  if (fallo) {
    console.error("Perfil:", fallo.code, fallo.message);
    return { ok: false, error: "No se pudieron guardar los cambios. Reintenta." };
  }

  revalidatePath("/", "layout"); // el Header muestra nombre y foto
  revalidatePath("/perfil");
  revalidatePath("/mis-autos");
  return { ok: true };
}
