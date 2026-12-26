import { ANIO_MAX, ANIO_MIN, CIUDADES, MARCAS } from "@/lib/constants";

export type Filtros = {
  marca: string;
  ciudad: string;
  precio_max: string;
  /** Año mínimo ("desde"). */
  anio: string;
};

export type ParametrosURL = { [clave: string]: string | string[] | undefined };

export const POR_PAGINA = 12;
const MAX_PAGINAS = 50;

function texto(valor: string | string[] | undefined): string {
  return typeof valor === "string" ? valor : "";
}

function entero(valor: string | string[] | undefined, min: number, max: number): string {
  const t = texto(valor);
  if (!/^\d{1,9}$/.test(t)) return "";
  const n = Number(t);
  return n >= min && n <= max ? String(n) : "";
}

/** Lee la URL descartando todo valor que no sea válido. */
export function leerFiltros(params: ParametrosURL): { filtros: Filtros; pagina: number } {
  const marca = texto(params.marca);
  const ciudad = texto(params.ciudad);

  return {
    filtros: {
      marca: (MARCAS as readonly string[]).includes(marca) ? marca : "",
      ciudad: (CIUDADES as readonly string[]).includes(ciudad) ? ciudad : "",
      precio_max: entero(params.precio_max, 1, 999_999_999),
      anio: entero(params.anio, ANIO_MIN, ANIO_MAX),
    },
    pagina: Number(entero(params.pagina, 1, MAX_PAGINAS) || 1),
  };
}

export function urlExplorar(filtros: Filtros, pagina = 1): string {
  const q = new URLSearchParams();
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor) q.set(clave, valor);
  });
  if (pagina > 1) q.set("pagina", String(pagina));
  const consulta = q.toString();
  return consulta ? `/?${consulta}` : "/";
}
