/** Cómo se presenta a quien vende: igual en la ficha, el comparador y su perfil. Sin React ni Supabase. */
export function nombreVendedor(
  vendedor: { tipo: string; nombre: string | null } | null,
  concesionario: { nombre: string } | null
): string | null {
  if (concesionario) return concesionario.nombre;
  if (!vendedor) return null;
  return vendedor.nombre?.trim() || (vendedor.tipo === "concesionario" ? "Concesionario" : "Particular");
}

export function textoActivos(activos: number): string {
  return `${activos} ${activos === 1 ? "auto activo" : "autos activos"}`;
}
