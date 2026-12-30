import { cache } from "react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";
import type { DatosConcesionario, Estadisticas } from "@/types/vehiculo";

/** null en las cuentas activadas antes de pedir estos datos. */
type NegocioPublico = Pick<
  DatosConcesionario,
  "ciudad" | "modalidad" | "experiencia" | "direccion" | "mapa_url" | "zona"
>;

type FilaPublica = {
  id: string;
  tipo: string;
  nombre_comercial: string | null;
  nombre_publico: string | null;
  avatar_url: string | null;
} & Partial<Estadisticas & { es_concesionario_verificado: boolean | null }> &
  { [K in keyof NegocioPublico]?: NegocioPublico[K] | null };

export type Concesionario = {
  nombre: string;
  avatar: string | null;
  verificado: boolean;
  estadisticas: Estadisticas;
  negocio: NegocioPublico | null;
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
    // "*" es seguro (la vista solo tiene columnas públicas) y no falla si falta correr 008.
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
        negocio:
          fila.modalidad && fila.ciudad && fila.experiencia
            ? {
                ciudad: fila.ciudad,
                modalidad: fila.modalidad,
                experiencia: fila.experiencia,
                direccion: fila.direccion ?? null,
                mapa_url: fila.mapa_url ?? null,
                zona: fila.zona ?? null,
              }
            : null,
      });
    }
  }
  return mapa;
}

export const obtenerConcesionario = cache(
  async (userId: string): Promise<Concesionario | null> =>
    (await obtenerConcesionarios([userId])).get(userId) ?? null
);

/** Fila de la vista vendedores_publicos (010): cualquiera con anuncios activos. */
export type Vendedor = {
  id: string;
  tipo: string;
  nombre: string | null;
  avatar_url: string | null;
  miembro_desde: string;
  activos: number;
};

/** Sin la vista (010 sin ejecutar) la ficha y el comparador funcionan sin estos datos. */
export async function obtenerVendedores(userIds: string[]): Promise<Map<string, Vendedor>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase.from("vendedores_publicos").select("*").in("id", ids).returns<Vendedor[]>();
  if (error) console.error("Vendedores públicos:", error.code, error.message);
  return new Map((data ?? []).map((v) => [v.id, v]));
}

/** Para /vendedores/[id]. Lanza si la base falla: un error no debe verse como "no existe". */
export const buscarVendedor = cache(async (id: string): Promise<Vendedor | null> => {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vendedores_publicos")
    .select("id, tipo, nombre, avatar_url, miembro_desde, activos")
    .eq("id", id)
    .maybeSingle<Vendedor>();
  if (error) throw new Error(`Vendedor: ${error.code} ${error.message}`);
  return data;
});

export const obtenerVendedor = cache(
  async (userId: string): Promise<Vendedor | null> => (await obtenerVendedores([userId])).get(userId) ?? null
);
