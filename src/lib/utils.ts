/**
 * Formatea un número como monto en USD.
 * Ejemplo: 12500 -> "$12,500"
 */
export function formatearPrecio(precio: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(precio);
}

/**
 * Formatea kilometraje.
 * Ejemplo: 85000 -> "85,000 km"
 */
export function formatearKm(km?: number | null): string {
  if (km === null || km === undefined) return "Sin especificar";
  return `${new Intl.NumberFormat("en-US").format(km)} km`;
}

/**
 * Genera el enlace directo a WhatsApp con mensaje predeterminado.
 */
export function urlWhatsApp(numero: string, mensaje: string): string {
  // Limpia cualquier caracter que no sea dígito
  const limpio = numero.replace(/\D/g, "");
  return `https://wa.me/${limpio}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * Helper para unir clases de forma condicional y limpia.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Anillo de foco para teclado. Es sombra: funciona aunque el control anule su outline. */
export const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

/**
 * Inserta una transformación en una URL de Cloudinary de nuestra cuenta.
 * Devuelve null para cualquier otro origen: nunca se carga una imagen ajena.
 */
export function urlImagen(url: string | null | undefined, transformacion: string): string | null {
  const base = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/`;
  if (!url?.startsWith(base)) return null;
  return `${base}${transformacion}/${url.slice(base.length)}`;
}

export const TRANSFORMACION_AVATAR = "f_auto,q_auto,c_fill,g_auto,w_256,h_256";
/** Header y menú: hasta 48px en pantallas de doble densidad. */
export const TRANSFORMACION_AVATAR_MINI = "f_auto,q_auto,c_fill,g_auto,w_96,h_96";
export const TRANSFORMACION_BANNER = "f_auto,q_auto,c_fill,g_auto,w_1344,h_448";

/** Mensaje para la persona si la base rechazó por un límite de la cuenta (007). Ningún otro error pasa. */
export function mensajeLimite(error: { code: string; hint: string | null; message: string }): string | null {
  const esLimite = error.code === "P0001" && ["limite_fotos", "limite_diario"].includes(error.hint ?? "");
  return esLimite ? error.message : null;
}

/** Tras un envío inválido, lleva a la persona al primer campo marcado con error. */
export function enfocarPrimerError(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  );
}

/** "diciembre de 2026", en hora de Venezuela. */
export function mesAnio(fecha: string): string {
  return new Intl.DateTimeFormat("es-VE", { month: "long", year: "numeric", timeZone: "America/Caracas" }).format(
    new Date(fecha)
  );
}
