/** Lógica pura del comparador: sin React ni Supabase, para poder probarla. */
export const MAX_COMPARAR = 3;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** ?ids=a,b,c → ids válidos, sin repetir, máximo 3. */
export function leerIds(valor: string | string[] | undefined): string[] {
  if (typeof valor !== "string") return [];
  return [...new Set(valor.split(",").filter((id) => UUID.test(id)))].slice(0, MAX_COMPARAR);
}

export function alternarSeleccion(ids: string[], id: string): { ids: string[]; lleno: boolean } {
  if (ids.includes(id)) return { ids: ids.filter((i) => i !== id), lleno: false };
  if (ids.length >= MAX_COMPARAR) return { ids, lleno: true };
  return { ids: [...ids, id], lleno: false };
}

export function mejores(valores: (number | null)[], preferir: "menor" | "mayor"): boolean[] {
  const v = valores.filter((x): x is number => x !== null);
  if (v.length < 2 || new Set(v).size === 1) return valores.map(() => false);
  const top = preferir === "menor" ? Math.min(...v) : Math.max(...v);
  return valores.map((x) => x === top);
}

type AutoResumible = { nombre: string; precio_usd: number; anio: number; km: number | null };

const usd = (n: number) => `$${new Intl.NumberFormat("en-US").format(n)}`;
const lista = (nombres: string[]) => nombres.join(" y ");

/** "Lo que cambia": frases calculadas con los datos del anuncio. */
export function resumen(autos: AutoResumible[]): string[] {
  if (autos.length < 2) return [];
  const frases: string[] = [];

  const [barato, segundo] = [...autos].sort((a, b) => a.precio_usd - b.precio_usd);
  if (autos.every((a) => a.precio_usd === barato.precio_usd)) frases.push("Cuestan lo mismo.");
  else if (barato.precio_usd < segundo.precio_usd)
    frases.push(`${barato.nombre} es el más barato: ${usd(segundo.precio_usd - barato.precio_usd)} menos que ${segundo.nombre}.`);
  else {
    // Con máximo 3 carros, un empate en el menor precio deja uno solo más caro.
    const baratos = autos.filter((a) => a.precio_usd === barato.precio_usd);
    const caro = autos.find((a) => a.precio_usd > barato.precio_usd)!;
    frases.push(`${lista(baratos.map((a) => a.nombre))} son los más baratos: ${usd(caro.precio_usd - barato.precio_usd)} menos que ${caro.nombre}.`);
  }

  const anio = Math.max(...autos.map((a) => a.anio));
  const nuevos = autos.filter((a) => a.anio === anio);
  if (nuevos.length === autos.length) frases.push(`Todos son del año ${anio}.`);
  else frases.push(`${nuevos.length > 1 ? "Más nuevos" : "Más nuevo"}: ${lista(nuevos.map((a) => a.nombre))} (${anio}).`);

  const sinKm = autos.filter((a) => a.km === null);
  if (sinKm.length) frases.push(`Pregunta el kilometraje de: ${lista(sinKm.map((a) => a.nombre))}.`);

  return frases;
}

/** Cuánto le falta a cada valor para igualar al mejor. null en el mejor, sin dato o sin ganador. */
export function distancias(valores: (number | null)[], preferir: "menor" | "mayor"): (number | null)[] {
  const gana = mejores(valores, preferir);
  const mejor = valores[gana.indexOf(true)] ?? null;
  return valores.map((v, i) => (mejor === null || v === null || gana[i] ? null : Math.abs(v - mejor)));
}

/** Que nadie lo haya indicado no es que sean iguales: esas filas van aparte. */
export function separarFilas<F extends { claves: (string | null)[] }>(filas: F[]) {
  const unico = (f: F) => new Set(f.claves).size === 1;
  return {
    distintas: filas.filter((f) => !unico(f)),
    iguales: filas.filter((f) => unico(f) && f.claves[0] !== null),
    sinDato: filas.filter((f) => unico(f) && f.claves[0] === null),
  };
}

/** "Toyota Corolla"; si se repite, con el año; si también coincide, numerado por orden. */
export function nombresUnicos(autos: { marca: string; modelo: string; anio: number }[]): string[] {
  const repetido = (lista: string[], i: number) => lista.filter((n) => n === lista[i]).length > 1;
  const cortos = autos.map((a) => `${a.marca} ${a.modelo}`);
  const conAnio = cortos.map((n, i) => (repetido(cortos, i) ? `${n} ${autos[i].anio}` : n));
  return conAnio.map((n, i) => (repetido(conAnio, i) ? `${n} (${conAnio.slice(0, i + 1).filter((x) => x === n).length})` : n));
}
