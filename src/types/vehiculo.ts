import type {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  DISPONIBILIDAD,
  ESTADO_CAUCHOS,
  FORMAS_PAGO,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
} from "@/lib/constants";

type Valor<T extends readonly { value: unknown }[]> = T[number]["value"];

/**
 * Columnas de 003 y 006. En la base admiten null por los anuncios viejos;
 * al publicar o editar, Zod exige todas menos la placa y condicion_tags.
 */
export type EspecificacionesExtra = {
  estado_cauchos: Valor<typeof ESTADO_CAUCHOS> | null;
  aire_acondicionado: Valor<typeof AIRE_ACONDICIONADO> | null;
  cantidad_duenos: Valor<typeof CANTIDAD_DUENOS> | null;
  papeles: Valor<typeof PAPELES_OPCIONES> | null;
  llaves: Valor<typeof LLAVES_OPCIONES> | null;
  color: string | null;
  /** Un solo carácter: 0–9 o A–Z. */
  placa_ultimo_digito: string | null;
  condicion_tags: Valor<typeof CONDICION_TAGS>[];
};

/** Tipo de la tabla vehiculos (espejo de schema.sql + 003 + 006) */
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

/**
 * Lo que la ficha entrega al navegador. Sin whatsapp ni user_id: el número solo viaja
 * en VehicleSeller y solo cuando hay sesión.
 */
export interface VehicleDetail extends Omit<Vehiculo, "whatsapp" | "user_id" | "imagenes"> {
  /** "Toyota Corolla 2015" */
  nombre: string;
}

export interface VehicleSeller {
  /** null si es un particular. */
  concesionario: { nombre: string; verificado: boolean } | null;
  /** null sin sesión o si el número guardado no es válido. */
  whatsapp: string | null;
}

export interface VehiclePhoto {
  grande: string;
  miniatura: string;
}

/** Lo que el comprador indica antes de abrir WhatsApp. Todo es opcional. */
export interface PurchaseIntentPayload {
  pagos: Valor<typeof FORMAS_PAGO>[];
  ciudad: string;
  disponibilidad: Valor<typeof DISPONIBILIDAD> | null;
}

/** Acción que se retoma al volver del acceso (?accion=). */
export type AccionPendiente = "contactar" | "guardar";

/** Totales de por vida de un vendedor (007). tasa_cierre_pct: null si no ha publicado nada. */
export type Estadisticas = {
  publicados_total: number;
  vendidos_total: number;
  tasa_cierre_pct: number | null;
};

/** Datos del negocio (008). Los escribe su dueño. */
export type DatosConcesionario = {
  nombre_comercial: string;
  ciudad: string;
  modalidad: "local" | "consignacion" | "ambos";
  direccion: string | null;
  mapa_url: string | null;
  zona: string | null;
  experiencia: "menos_1" | "1_3" | "4_10" | "mas_10";
  responsable_nombre: string;
  responsable_cargo: string;
  whatsapp: string;
  enlace: string | null;
  rif: string | null;
};

/** La fila completa. verificacion solo la cambia KARRO. */
export type MiConcesionario = DatosConcesionario & {
  verificacion: "sin_solicitar" | "pendiente" | "aprobada" | "rechazada";
  motivo_rechazo: string | null;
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
