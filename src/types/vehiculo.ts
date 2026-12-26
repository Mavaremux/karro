import type {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
} from "@/lib/constants";

type Valor<T extends readonly { value: unknown }[]> = T[number]["value"];

/** Columnas opcionales de 003_especificaciones_extra.sql */
export type EspecificacionesExtra = {
  estado_cauchos: Valor<typeof ESTADO_CAUCHOS> | null;
  aire_acondicionado: Valor<typeof AIRE_ACONDICIONADO> | null;
  cantidad_duenos: Valor<typeof CANTIDAD_DUENOS> | null;
  papeles: Valor<typeof PAPELES_OPCIONES> | null;
  llaves: Valor<typeof LLAVES_OPCIONES> | null;
  color: string | null;
  placa_ultimo_digito: number | null;
  condicion_tags: Valor<typeof CONDICION_TAGS>[];
};

/** Tipo de la tabla vehiculos (espejo de schema.sql + 003) */
export type Vehiculo = EspecificacionesExtra & {
  id: string;
  user_id: string;
  marca: string;
  modelo: string;
  anio: number;
  precio_usd: number;
  km: number | null;
  transmision: "manual" | "automatica" | null;
  combustible: "gasolina" | "diesel" | "hibrido" | "electrico" | "gas" | null;
  ciudad: string;
  descripcion: string | null;
  whatsapp: string;
  imagenes: string[];
  estado: "activo" | "vendido";
  created_at: string;
};

/** Tipo del perfil de usuario */
export type Perfil = {
  id: string;
  nombre: string | null;
  tipo: "particular" | "concesionario";
  nombre_comercial: string | null;
  whatsapp: string | null;
  nombre_publico: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
};
