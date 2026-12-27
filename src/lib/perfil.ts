import { cache } from "react";
import { createClient, getUsuario } from "@/lib/supabase/server";
import type { Estadisticas, Perfil } from "@/types/vehiculo";

export type MiPerfil = Pick<Perfil, "tipo" | "nombre_publico" | "bio" | "avatar_url" | "banner_url">;

/**
 * Perfil propio, compartido entre Header y /perfil en un mismo request.
 * null: no hay fila todavía. undefined: no se pudo leer.
 */
export const obtenerMiPerfil = cache(async (): Promise<MiPerfil | null | undefined> => {
  const user = await getUsuario();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select("tipo, nombre_publico, bio, avatar_url, banner_url")
    .eq("id", user.id)
    .maybeSingle<MiPerfil>();

  // El Header está en todas las páginas: un fallo aquí no debe tumbarlas.
  if (error) {
    console.error("Perfil:", error.code, error.message);
    return undefined;
  }
  return data;
});

/** Totales propios de por vida, también para particulares. null: no se pudieron leer. */
export const obtenerMisEstadisticas = cache(async (): Promise<Estadisticas | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("mis_estadisticas").maybeSingle<Estadisticas>();
  if (error) console.error("Estadísticas:", error.code, error.message);
  return data;
});
