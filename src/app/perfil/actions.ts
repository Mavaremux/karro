"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { perfilSchema } from "@/lib/validators";

/** Guarda solo los campos enviados. Devuelve el error, o null si se guardó. */
export async function actualizarPerfil(datos: unknown): Promise<string | null> {
  const user = await getUsuario();
  if (!user) redirect("/login?next=/perfil");

  const cambios = perfilSchema.safeParse(datos);
  if (!cambios.success) return cambios.error.issues[0].message;

  const fallo = "No se pudieron guardar los cambios. Reintenta.";
  if (Object.keys(cambios.data).length === 0) return fallo;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .update(cambios.data)
    .eq("id", user.id)
    .select("id");

  if (error || data.length === 0) {
    if (error) console.error("Perfil:", error.code, error.message);
    return fallo;
  }
  revalidatePath("/", "layout"); // el Header muestra nombre y foto
  return null;
}
