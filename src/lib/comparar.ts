import { useSyncExternalStore } from "react";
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

const sinSuscripcion = () => () => {};

/** false durante el SSR: hasta hidratar no se sabe qué hay en el dispositivo. */
export function useHidratado(): boolean {
  return useSyncExternalStore(sinSuscripcion, () => true, () => false);
}

export { alternarSeleccion } from "@/lib/comparar-logica";
