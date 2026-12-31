import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
  TRANSMISIONES,
} from "@/lib/constants";
import { mesAnio, urlImagen } from "@/lib/utils";
import { nombreVendedor } from "@/lib/vendedor-logica";
import type { Concesionario, Vendedor } from "@/lib/vendedores";
import type { Vehiculo } from "@/types/vehiculo";

export type AutoComparado = Omit<Vehiculo, "whatsapp" | "descripcion">;

/** Lo que muestra una ranura. Basta con esto mientras llega el resto desde el servidor. */
export type AutoRanura = Pick<Vehiculo, "id" | "marca" | "modelo" | "anio" | "precio_usd"> & { foto: string | null };

/** null: el vendedor no lo indicó. */
export type DetalleAuto = {
  km: number | null;
  documentos: string | null;
  duenos: string | null;
  cauchos: string | null;
  aire: string | null;
  llaves: string | null;
  transmision: string | null;
  detalles: string | null;
  vendedor: string | null;
  /** Concesionario aprobado por KARRO: se muestra como sello, no como texto. */
  verificado: boolean;
  vendedorHref: string | null;
  desde: string | null;
  activos: string | null;
};

/** Sin detalle: recién elegido, el servidor aún no responde. */
export type AutoVista = AutoRanura & { detalle: DetalleAuto | null };

export const fotoRanura = (imagenes: string[]) => urlImagen(imagenes[0], "f_auto,q_auto,c_fill,g_auto,w_640,h_480");

const etiqueta = (opciones: readonly { value: unknown; label: string }[], valor: unknown) =>
  opciones.find((o) => o.value === valor)?.label ?? null;

export function crearVista(a: AutoComparado, vendedor: Vendedor | null, concesionario: Concesionario | null): AutoVista {
  const nombre = nombreVendedor(vendedor, concesionario);
  return {
    id: a.id,
    marca: a.marca,
    modelo: a.modelo,
    anio: a.anio,
    precio_usd: a.precio_usd,
    foto: fotoRanura(a.imagenes),
    detalle: {
      km: a.km,
      documentos: etiqueta(PAPELES_OPCIONES, a.papeles),
      duenos: etiqueta(CANTIDAD_DUENOS, a.cantidad_duenos),
      cauchos: etiqueta(ESTADO_CAUCHOS, a.estado_cauchos),
      aire: etiqueta(AIRE_ACONDICIONADO, a.aire_acondicionado),
      llaves: etiqueta(LLAVES_OPCIONES, a.llaves),
      transmision: etiqueta(TRANSMISIONES, a.transmision),
      detalles: CONDICION_TAGS.filter((t) => a.condicion_tags.includes(t.value)).map((t) => t.label).join(", ") || null,
      vendedor: concesionario && !concesionario.verificado ? `${nombre} (concesionario)` : nombre,
      verificado: concesionario?.verificado ?? false,
      vendedorHref: vendedor && `/vendedores/${vendedor.id}`,
      desde: vendedor && mesAnio(vendedor.miembro_desde),
      activos: vendedor && String(vendedor.activos),
    },
  };
}
