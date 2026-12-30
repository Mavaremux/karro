/** Lógica pura del kit de venta y de las etiquetas de un anuncio. */
type Anuncio = { marca: string; modelo: string; anio: number; precio_usd: number; km: number | null; ciudad: string };

const numero = (n: number) => new Intl.NumberFormat("en-US").format(n);

export function textoAnuncio(a: Anuncio, url: string): string {
  const datos = [`$${numero(a.precio_usd)}`, a.km !== null ? `${numero(a.km)} km` : null, a.ciudad]
    .filter(Boolean)
    .join(" · ");
  return `Vendo ${a.marca} ${a.modelo} ${a.anio}\n${datos}\nFotos y contacto: ${url}`;
}

/** Lo que se ahorra frente a la comisión que la persona escribe. null si no es un porcentaje válido. */
export function ahorro(precio: number, comision: string): number | null {
  const pct = Number(comision.trim().replace(",", "."));
  return Number.isFinite(pct) && pct > 0 && pct <= 100 ? Math.round((precio * pct) / 100) : null;
}

const SIETE_DIAS = 7 * 24 * 60 * 60 * 1000;

export function etiquetas(
  a: { created_at: string; cantidad_duenos: string | null },
  ahora: Date = new Date()
): string[] {
  const nuevo = ahora.getTime() - new Date(a.created_at).getTime() < SIETE_DIAS;
  return [nuevo ? "Nuevo" : null, a.cantidad_duenos === "1" ? "Único dueño" : null].filter(
    (e): e is string => e !== null
  );
}
