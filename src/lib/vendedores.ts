import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";
import type { Estadisticas } from "@/types/vehiculo";

type FilaPublica = {
  id: string;
  tipo: string;
  nombre_comercial: string | null;
  nombre_publico: string | null;
  avatar_url: string | null;
} & Partial<Estadisticas & { es_concesionario_verificado: boolean | null }>;

export type Concesionario = {
  nombre: string;
  avatar: string | null;
  verificado: boolean;
  estadisticas: Estadisticas;
};

/** Los ids viajan en la URL de la consulta: en lotes no supera el largo permitido. */
const LOTE = 100;

/**
 * Datos públicos de los concesionarios entre esos vendedores; los particulares no aparecen.
 * Una consulta por lote, nunca una por auto.
 */
export async function obtenerConcesionarios(userIds: string[]): Promise<Map<string, Concesionario>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Map();
  const lotes = Array.from({ length: Math.ceil(ids.length / LOTE) }, (_, i) => ids.slice(i * LOTE, (i + 1) * LOTE));

  const supabase = await createClient();
  const respuestas = await Promise.all(
    // "*" es seguro (la vista solo tiene columnas públicas) y no falla si falta correr 007.
    lotes.map((lote) => supabase.from("perfiles_publicos").select("*").in("id", lote).returns<FilaPublica[]>())
  );

  const mapa = new Map<string, Concesionario>();
  for (const { data, error } of respuestas) {
    // Sin la vista todo funciona igual, solo que sin insignia.
    if (error) console.error("Vendedores:", error.code, error.message);
    for (const fila of data ?? []) {
      if (fila.tipo !== "concesionario") continue;
      mapa.set(fila.id, {
        nombre: fila.nombre_comercial?.trim() || fila.nombre_publico || "Concesionario",
        avatar: urlImagen(fila.avatar_url, TRANSFORMACION_AVATAR),
        verificado: fila.es_concesionario_verificado ?? false,
        estadisticas: {
          publicados_total: fila.publicados_total ?? 0,
          vendidos_total: fila.vendidos_total ?? 0,
          tasa_cierre_pct: fila.tasa_cierre_pct ?? null,
        },
      });
    }
  }
  return mapa;
}

export const obtenerConcesionario = cache(
  async (userId: string): Promise<Concesionario | null> =>
    (await obtenerConcesionarios([userId])).get(userId) ?? null
);
