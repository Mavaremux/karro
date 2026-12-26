/** Debe coincidir exactamente con las Redirect URLs de Supabase: sin query extra. */
export const RUTA_CALLBACK = "/auth/callback";

/** Cookie corta con la ruta a la que se vuelve tras entrar (p. ej. /publicar). */
export const COOKIE_RETORNO = "karro_retorno";

/**
 * Solo rutas internas: "@otro.com", "//otro.com" o "/\otro.com" cambiarían el dominio.
 * Sin espacios ni tabuladores: el navegador los quita y "/<tab>/otro.com" pasa a "//otro.com".
 */
export function rutaInterna(valor: unknown): string {
  return typeof valor === "string" && /^\/(?![/\\])[^\s\\]*$/.test(valor)
    ? valor
    : "/";
}

/** Traduce los errores de Supabase Auth al pedir el enlace. */
export function mensajeErrorAuth(codigo?: string): string {
  switch (codigo) {
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Se enviaron demasiados correos. Espera unos minutos y vuelve a intentar.";
    case "email_address_not_authorized":
      return "Todavía no podemos enviar correos a esa dirección.";
    case "email_address_invalid":
    case "validation_failed":
      return "Revisa el correo: esa dirección no es válida.";
    default:
      return "No se pudo iniciar sesión. Revisa tu internet y vuelve a intentar.";
  }
}
