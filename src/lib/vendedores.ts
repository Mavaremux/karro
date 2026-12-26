import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Nombre comercial si el vendedor es concesionario (vista 002, sin datos privados). */
export const obtenerConcesionario = cache(async (userId: string): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles_publicos")
    .select("tipo, nombre_comercial")
    .eq("id", userId)
    .maybeSingle<{ tipo: string; nombre_comercial: string | null }>();

  // Sin la vista todo funciona igual, solo que sin insignia.
  if (error || data?.tipo !== "concesionario") return null;
  return data.nombre_comercial?.trim() || "Concesionario";
});
