/** Debe coincidir exactamente con las Redirect URLs de Supabase: sin query extra. */
export const RUTA_CALLBACK = "/auth/callback";

/** Destino del enlace de recuperación: ya con sesión, pide la contraseña nueva. */
export const RUTA_NUEVA_CLAVE = "/login?modo=nueva-clave";

/** Cookie corta con la ruta a la que se vuelve tras entrar (p. ej. /publicar). */
export const COOKIE_RETORNO = "karro_retorno";

/**
 * Solo rutas internas: "@otro.com", "//otro.com" o "/\otro.com" cambiarían el dominio.
 * Sin espacios ni tabuladores: el navegador los quita y "/<tab>/otro.com" pasa a "//otro.com".
 * Tampoco "//" en medio: "/..//otro.com" se normaliza a "//otro.com".
 */
export function rutaInterna(valor: unknown): string {
  return typeof valor === "string" && /^\/(?!\/)[^\s\\]*$/.test(valor) && !/^[^?#]*\/\//.test(valor)
    ? valor
    : "/";
}

/** Traduce los errores de Supabase Auth. Nunca dice si un correo tiene cuenta. */
export function mensajeErrorAuth(codigo?: string, estado?: number): string {
  switch (codigo) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    // Supabase solo responde esto si la contraseña es correcta: no delata cuentas ajenas.
    case "email_not_confirmed":
      return "Falta verificar tu correo. Abre el enlace que te enviamos y revisa también Spam.";
    case "weak_password":
      return "Esa contraseña es fácil de adivinar. Usa una más larga o menos común.";
    case "same_password":
      return "Esa ya es tu contraseña. Escribe una distinta.";
    case "reauthentication_needed":
    case "session_not_found":
      return "Por seguridad, pide un enlace nuevo para cambiar la contraseña.";
    case "signup_disabled":
      return "Por ahora no se pueden crear cuentas nuevas.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Se enviaron demasiados correos. Espera unos minutos y vuelve a intentar.";
    case "email_address_not_authorized":
      return "Todavía no podemos enviar correos a esa dirección.";
    case "email_address_invalid":
    case "validation_failed":
      return "Revisa el correo: esa dirección no es válida.";
    default:
      if (estado === 429) return "Demasiados intentos. Espera unos minutos y vuelve a intentar.";
      return "No se pudo completar. Revisa tu internet y vuelve a intentar.";
  }
}
