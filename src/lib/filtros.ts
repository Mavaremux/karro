import { z } from "zod";
import { ANIO_MAX, ANIO_MIN, CAMIONETAS, CIUDADES, MARCAS, MAX_FAVORITOS } from "@/lib/constants";

/** Orden de Explorar. "recientes" es el valor por defecto y no se escribe en la URL. */
export const ORDENES = [
  { value: "recientes", label: "Más recientes", columna: "created_at", asc: false },
  { value: "precio_asc", label: "Menor precio", columna: "precio_usd", asc: true },
  { value: "precio_desc", label: "Mayor precio", columna: "precio_usd", asc: false },
  { value: "km_asc", label: "Menor kilometraje", columna: "km", asc: true },
] as const;

/** Todo el estado de Explorar vive aquí: lo que no esté en este tipo se pierde al filtrar. */
export type Filtros = {
  q: string;
  marca: string;
  ciudad: string;
  precio_max: string;
  /** Año mínimo ("desde"). */
  anio: string;
  /** Id del vendedor. */
  vendedor: string;
  /** Ids separados por coma: el servidor no puede leer localStorage. */
  favoritos: string;
  orden: string;
};

export const SIN_FILTROS: Filtros = {
  q: "",
  marca: "",
  ciudad: "",
  precio_max: "",
  anio: "",
  vendedor: "",
  favoritos: "",
  orden: "",
};

export type ParametrosURL = { [clave: string]: string | string[] | undefined };

/** Id de la zona de filtros y resultados: los enlaces de la portada bajan hasta ella. */
export const ANCLA_AUTOS = "catalogo";

export const POR_PAGINA = 12;
const MAX_PAGINAS = 50;
export const MAX_BUSQUEDA = 60;

function texto(valor: string | string[] | undefined): string {
  return typeof valor === "string" ? valor : "";
}

function entero(valor: string | string[] | undefined, min: number, max: number): string {
  const t = texto(valor);
  if (!/^\d{1,9}$/.test(t)) return "";
  const n = Number(t);
  return n >= min && n <= max ? String(n) : "";
}

const esUuid = (valor: string) => z.uuid().safeParse(valor).success;

/**
 * Deja solo letras, números, espacios, puntos y guiones. Así ningún carácter con
 * significado en PostgREST o en ILIKE (% _ * , ( ) " \) llega a la consulta.
 */
export function limpiarBusqueda(valor: string): string {
  return valor
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}.\- ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_BUSQUEDA)
    .trim();
}

/**
 * Una condición OR por palabra (se combinan con AND): "toyota corolla 2015" exige
 * que cada palabra esté en la marca, en el modelo o sea el año. "Camionetas" se traduce a sus modelos.
 */
export function condicionesBusqueda(q: string): string[] {
  return limpiarBusqueda(q)
    .split(" ")
    .filter(Boolean)
    .map((palabra) => {
      if (/^camionetas?$/i.test(palabra)) {
        return [
          ...CAMIONETAS.marcas.map((m) => `marca.ilike."${m}"`),
          ...CAMIONETAS.modelos.map((m) => `modelo.ilike."%${m}%"`),
        ].join(",");
      }
      const partes = [`marca.ilike."%${palabra}%"`, `modelo.ilike."%${palabra}%"`];
      const anio = entero(palabra, ANIO_MIN, ANIO_MAX);
      if (anio) partes.push(`anio.eq.${anio}`);
      return partes.join(",");
    });
}

/** Lee la URL descartando todo valor que no sea válido. */
export function leerFiltros(params: ParametrosURL): { filtros: Filtros; pagina: number } {
  const marca = texto(params.marca);
  const ciudad = texto(params.ciudad);
  const vendedor = texto(params.vendedor);
  const orden = texto(params.orden);

  return {
    filtros: {
      q: limpiarBusqueda(texto(params.q)),
      marca: (MARCAS as readonly string[]).includes(marca) ? marca : "",
      ciudad: (CIUDADES as readonly string[]).includes(ciudad) ? ciudad : "",
      precio_max: entero(params.precio_max, 1, 999_999_999),
      anio: entero(params.anio, ANIO_MIN, ANIO_MAX),
      vendedor: esUuid(vendedor) ? vendedor : "",
      favoritos: texto(params.favoritos).split(",").filter(esUuid).slice(0, MAX_FAVORITOS).join(","),
      orden: orden !== "recientes" && ORDENES.some((o) => o.value === orden) ? orden : "",
    },
    pagina: Number(entero(params.pagina, 1, MAX_PAGINAS) || 1),
  };
}

/** El orden no cuenta como filtro: no reduce resultados. */
export function hayFiltros(filtros: Filtros): boolean {
  return Object.entries(filtros).some(([clave, valor]) => clave !== "orden" && valor);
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
