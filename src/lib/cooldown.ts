import { useSyncExternalStore } from "react";

/** Igual al intervalo mínimo por usuario de Supabase Auth. */
const SEGUNDOS = 60;
const CLAVE = "karro_enlace_hasta";

// Sin localStorage (bloqueado o lleno) la espera sigue valiendo hasta recargar.
let respaldo = 0;

function leerRestante(): number {
  let hasta = respaldo;
  try {
    hasta = Math.max(hasta, Number(localStorage.getItem(CLAVE)) || 0);
  } catch {}
  const restante = Math.ceil((hasta - Date.now()) / 1000);
  // Más de 60 s solo ocurre si cambió el reloj del teléfono: no se bloquea.
  return restante > 0 && restante <= SEGUNDOS ? restante : 0;
}

function suscribir(avisar: () => void) {
  const intervalo = setInterval(avisar, 500);
  return () => clearInterval(intervalo);
}

/**
 * Segundos que faltan para pedir otro enlace. Sobrevive a recargas y pestañas.
 * Es ayuda visual: el límite real lo imponen los Rate Limits de Supabase.
 */
export function useCooldown(): number {
  return useSyncExternalStore(suscribir, leerRestante, () => 0);
}

export function iniciarCooldown() {
  respaldo = Date.now() + SEGUNDOS * 1000;
  try {
    localStorage.setItem(CLAVE, String(respaldo));
  } catch {}
}
