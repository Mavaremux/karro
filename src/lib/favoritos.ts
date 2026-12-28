import { useSyncExternalStore } from "react";
import { MAX_FAVORITOS } from "@/lib/constants";

const CLAVE = "karro_favoritos";

const oyentes = new Set<() => void>();
// Sin localStorage (bloqueado o lleno) los favoritos duran hasta recargar.
let respaldo = "";

/** Ids separados por coma: un string es estable para useSyncExternalStore. */
function leer(): string {
  try {
    return localStorage.getItem(CLAVE) ?? respaldo;
  } catch {
    return respaldo;
  }
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  window.addEventListener("storage", avisar); // cambios desde otra pestaña
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Favoritos del dispositivo, el más reciente primero. Vacío durante el SSR. */
export function useFavoritos(): string {
  return useSyncExternalStore(suscribir, leer, () => "");
}

/** Idempotente: repetirla no quita el favorito. */
export function agregarFavorito(id: string) {
  if (!leer().split(",").includes(id)) alternarFavorito(id);
}

export function alternarFavorito(id: string) {
  const ids = leer().split(",").filter(Boolean);
  const nuevos = ids.includes(id) ? ids.filter((i) => i !== id) : [id, ...ids];
  respaldo = nuevos.slice(0, MAX_FAVORITOS).join(",");
  try {
    localStorage.setItem(CLAVE, respaldo);
  } catch {}
  oyentes.forEach((avisar) => avisar());
}
