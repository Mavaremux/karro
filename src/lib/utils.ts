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
