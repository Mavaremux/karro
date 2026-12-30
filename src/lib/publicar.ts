import { mensajeLimite } from "@/lib/utils";

/** El id permite armar el enlace y el kit sin salir de la pantalla de éxito. */
export type ResultadoPublicar = { ok: true; id: string } | { ok: false; error: string };

export const SESION_VENCIDA = "Tu sesión venció. Inicia sesión en otra pestaña y vuelve a tocar Publicar.";
export const FALLO_PUBLICAR = "No se pudo registrar el vehículo. Por favor, intenta de nuevo.";

/** Traduce la respuesta de la base a algo que la persona pueda usar. */
export function resultadoPublicar(
  fila: { id: string } | null,
  error: { code: string; hint: string | null; message: string } | null
): ResultadoPublicar {
  if (error) {
    return {
      ok: false,
      error: error.code === "PGRST301" ? SESION_VENCIDA : (mensajeLimite(error) ?? FALLO_PUBLICAR),
    };
  }
  return fila ? { ok: true, id: fila.id } : { ok: false, error: FALLO_PUBLICAR };
}
