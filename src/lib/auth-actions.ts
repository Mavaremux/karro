"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function cerrarSesion(): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  // Si falla, la sesión sigue viva: hay que decirlo, no fingir que se cerró.
  if (error) return "No se pudo cerrar la sesión. Reintenta.";

  revalidatePath("/", "layout");
  redirect("/");
}
