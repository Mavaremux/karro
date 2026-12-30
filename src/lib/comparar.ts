import { leerIds } from "@/lib/comparar-logica";

/** Selección del comparador en este dispositivo. En /comparar manda la URL. */
const CLAVE = "karro_comparar";

export function guardarSeleccion(ids: string[]) {
  try {
    localStorage.setItem(CLAVE, ids.join(","));
  } catch {}
}

export function leerSeleccion(): string[] {
  try {
    return leerIds(localStorage.getItem(CLAVE) ?? "");
  } catch {
    return [];
  }
}
