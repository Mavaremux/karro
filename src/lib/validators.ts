import { z } from "zod";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CLAVE_MIN,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  CIUDADES,
  DISPONIBILIDAD,
  EXPERIENCIA,
  FORMAS_PAGO,
  MAX_BIO,
  MAX_CARGO,
  MAX_COLOR,
  MAX_COMPRADOR,
  MAX_DETALLE_REPORTE,
  MAX_DIRECCION,
  MAX_FOTOS_CONCESIONARIO,
  MAX_NOMBRE_COMERCIAL,
  MAX_NOMBRE_PUBLICO,
  MAX_RESPONSABLE,
  MAX_ZONA,
  PAPELES_OPCIONES,
} from "@/lib/constants";
import type { EspecificacionesExtra } from "@/types/vehiculo";

/**
 * Validador estricto para URLs de Cloudinary:
 * - Debe ser HTTPS
 * - Hostname obligatorio: res.cloudinary.com
 * - Solo nuestra cuenta: cualquier otra la rechaza también la base (001)
 */
const cloudinaryUrlSchema = z
  .string()
  .url("URL de imagen inválida")
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          parsed.hostname === "res.cloudinary.com" &&
          parsed.pathname.startsWith(
            `/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/`
          )
        );
      } catch {
        return false;
      }
    },
    { message: "La imagen debe estar alojada en Cloudinary (HTTPS)" }
  );

/** Deja el número como lo exige wa.me: "0424 1234567" -> "584241234567" */
export function normalizarWhatsApp(valor: string): string {
  let d = valor.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("580")) d = `58${d.slice(3)}`;
  if (/^0\d{10}$/.test(d)) return `58${d.slice(1)}`;
  if (/^4\d{9}$/.test(d)) return `58${d}`;
  return d;
}

/** Acepta lo que escribe la persona y entrega el formato de wa.me. */
export const whatsappSchema = z
  .string()
  .regex(/^\+?[\d\s\-()]+$/, "Usa solo números en el WhatsApp")
  .transform(normalizarWhatsApp)
  .pipe(z.string().regex(/^[1-9]\d{9,14}$/, "Escribe el WhatsApp completo: 0424 1234567"));

/** Vacío o ausente equivale a "sin especificar" (null en la base). */
const vacioANull = (v: unknown) =>
  v === undefined || (typeof v === "string" && v.trim() === "") ? null : v;

const PLACA_INVALIDA = "Ingresa solo el último carácter (letra o número).";

/** Obligatorios al publicar y al editar, salvo la placa y condicion_tags. */
const extrasSchema = z.object({
  estado_cauchos: z.enum(ESTADO_CAUCHOS.map((o) => o.value), { error: "Indica el estado de los cauchos" }),
  aire_acondicionado: z.enum(AIRE_ACONDICIONADO.map((o) => o.value), {
    error: "Indica cómo está el aire acondicionado",
  }),
  cantidad_duenos: z.enum(CANTIDAD_DUENOS.map((o) => o.value), { error: "Indica cuántos dueños ha tenido" }),
  papeles: z.enum(PAPELES_OPCIONES.map((o) => o.value), { error: "Indica el estado de los papeles" }),
  llaves: z.literal(LLAVES_OPCIONES.map((o) => o.value), { error: "Indica cuántas llaves tiene" }),
  color: z
    .string({ error: "Escribe el color" })
    .trim()
    .min(1, "Escribe el color")
    .min(2, "Escribe el color completo")
    .max(MAX_COLOR, `El color admite hasta ${MAX_COLOR} caracteres`)
    // Tres dígitos seguidos no son un color: evita que alguien pegue la placa aquí.
    .regex(/^(?!.*\d{3})/, "Escribe solo el color, nunca la placa"),
  placa_ultimo_digito: z.preprocess(
    vacioANull,
    z
      .string({ error: PLACA_INVALIDA })
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]$/, PLACA_INVALIDA)
      .nullable()
  ),
  condicion_tags: z
    .array(z.enum(CONDICION_TAGS.map((o) => o.value)))
    .max(CONDICION_TAGS.length, "Demasiadas condiciones")
    .refine((tags) => new Set(tags).size === tags.length, "Hay condiciones repetidas")
    .default([]),
});

/** Columnas de 003, nombradas una a una para no escribir nada que no esté aquí. */
export function columnasExtra(v: EspecificacionesExtra): EspecificacionesExtra {
  return {
    estado_cauchos: v.estado_cauchos,
    aire_acondicionado: v.aire_acondicionado,
    cantidad_duenos: v.cantidad_duenos,
    papeles: v.papeles,
    llaves: v.llaves,
    color: v.color,
    placa_ultimo_digito: v.placa_ultimo_digito,
    condicion_tags: v.condicion_tags,
  };
}

const imagenesSchema = (maxFotos: number) =>
  z
    .array(cloudinaryUrlSchema)
    .min(1, "Agrega al menos una foto")
    .max(maxFotos, `Máximo ${maxFotos} fotos permitidas`)
    .refine((urls) => new Set(urls).size === urls.length, "Hay fotos repetidas");

/** Paso 1 de Publicar: todo menos fotos y contacto. */
export const paso1Schema = extrasSchema.extend({
  marca: z.string({ error: "Selecciona una marca" }).min(1, "Selecciona una marca"),
  modelo: z
    .string({ error: "Escribe el modelo" })
    .trim()
    .min(1, "Escribe el modelo")
    .max(60, "El modelo admite hasta 60 caracteres"),
  anio: z
    .number({ error: "Selecciona el año" })
    .int()
    .min(1950, "Año mínimo permitido: 1950")
    .max(2100, "Año máximo permitido: 2100"),
  precio_usd: z
    .number({ error: "Escribe el precio" })
    .int("Escribe el precio sin decimales")
    .positive("El precio debe ser mayor a 0")
    .max(100_000_000, "Revisa el precio: es demasiado alto"),
  km: z
    .number({ error: "Kilometraje inválido" })
    .int("Escribe el kilometraje sin decimales")
    .min(0, "El kilometraje no puede ser negativo")
    .max(10_000_000, "Revisa el kilometraje: es demasiado alto")
    .optional(),
  transmision: z.enum(["manual", "automatica"]).optional(),
  combustible: z
    .enum(["gasolina", "diesel", "hibrido", "electrico", "gas"])
    .optional(),
  ciudad: z.string({ error: "Selecciona una ciudad" }).min(1, "Selecciona una ciudad"),
});

const datosSchema = paso1Schema.extend({
  descripcion: z.string().max(500, "La descripción admite hasta 500 caracteres").optional(),
  whatsapp: whatsappSchema,
});

/** Publicación completa. maxFotos sale del tipo de cuenta leído en el servidor, nunca del cliente. */
export const crearVehiculoSchema = (maxFotos: number) =>
  datosSchema.extend({ imagenes: imagenesSchema(maxFotos) });

/** Primer mensaje de cada campo, para mostrarlo junto a su control. */
export type Errores = Partial<Record<string, string>>;

export function erroresPorCampo(error: z.ZodError | undefined): Errores {
  const errores: Errores = {};
  for (const { path, message } of error?.issues ?? []) errores[String(path[0])] ??= message;
  return errores;
}

/**
 * Lo único que el dueño puede editar. Zod descarta cualquier otra clave
 * (id, user_id, estado, created_at…), así que nunca llega al update.
 */
export const edicionSchema = datosSchema
  .pick({
    precio_usd: true,
    km: true,
    transmision: true,
    combustible: true,
    ciudad: true,
    descripcion: true,
    whatsapp: true,
    estado_cauchos: true,
    aire_acondicionado: true,
    cantidad_duenos: true,
    papeles: true,
    llaves: true,
    color: true,
    placa_ultimo_digito: true,
    condicion_tags: true,
  })
  // Solo llega si cambiaron las fotos. Aquí va el tope absoluto; el de la cuenta lo revisa la acción.
  .extend({ imagenes: imagenesSchema(MAX_FOTOS_CONCESIONARIO).optional() });

export const reporteSchema = z.object({
  vehiculo_id: z.uuid("Este anuncio no es válido"),
  motivo: z.enum(["estafa", "datos_falsos", "ya_vendido", "otro"], { error: "Elige un motivo" }),
  detalle: z
    .string()
    .trim()
    .max(MAX_DETALLE_REPORTE, `El detalle admite hasta ${MAX_DETALLE_REPORTE} caracteres`)
    .optional(),
});

/** Lo que el comprador indica antes de abrir WhatsApp. No se guarda: solo redacta el mensaje. */
export const compraSchema = z.object({
  nombre: z
    .string({ error: "Escribe tu nombre" })
    // Un salto de línea pegado partiría el mensaje.
    .transform((v) => v.replace(/\s+/g, " ").trim())
    .pipe(
      z.string().min(2, "Escribe tu nombre").max(MAX_COMPRADOR, `El nombre admite hasta ${MAX_COMPRADOR} caracteres`)
    ),
  pagos: z.array(z.enum(FORMAS_PAGO.map((o) => o.value))).max(FORMAS_PAGO.length),
  ciudad: z.enum(["", ...CIUDADES]),
  disponibilidad: z.enum(DISPONIBILIDAD.map((o) => o.value)).nullable(),
});

/** "j123456789" o "J-12345678-9" -> "J-12345678-9" */
const rifSchema = z
  .string()
  .transform((v) => v.toUpperCase().replace(/[^A-Z0-9]/g, ""))
  .pipe(z.string().regex(/^[VEJPGC]\d{9}$/, "Escribe el RIF completo: J-12345678-9"))
  .transform((v) => `${v[0]}-${v.slice(1, 9)}-${v[9]}`);

const textoSchema = (min: number, max: number, mensaje: string) =>
  z.string({ error: mensaje }).trim().min(min, mensaje).max(max, `Admite hasta ${max} caracteres`);

/** Los enlaces que da Google Maps al compartir. Mismo patrón que negocios_concesionario_mapa (008). */
const MAPA =
  /^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.com\/|(www\.)?google\.(com|co\.ve)\/maps)\S*$/;

/** "@miautos" -> "https://instagram.com/miautos"; "miautos.com" -> "https://miautos.com" */
function normalizarEnlace(valor: string): string {
  const v = valor.trim();
  if (v.startsWith("@")) return `https://instagram.com/${v.slice(1)}`;
  return `https://${v.replace(/^https?:\/\//i, "")}`;
}

const negocioSchema = z.object({
  nombre_comercial: textoSchema(2, MAX_NOMBRE_COMERCIAL, "Escribe el nombre comercial"),
  ciudad: z.enum(CIUDADES, { error: "Selecciona una ciudad" }),
  experiencia: z.enum(EXPERIENCIA.map((o) => o.value), { error: "Indica la experiencia" }),
});

/** Lo que no corresponde a la modalidad se guarda vacío, aunque se haya escrito antes de cambiarla. */
const nuloSchema = z.unknown().transform(() => null);
const conLocalSchema = {
  direccion: textoSchema(5, MAX_DIRECCION, "Escribe la dirección del local"),
  mapa_url: z.preprocess(
    vacioANull,
    z
      .string()
      .trim()
      .max(500, "Usa el enlace corto de Google Maps")
      .regex(MAPA, "Pega el enlace de Compartir de Google Maps")
      .nullable()
  ),
  zona: nuloSchema,
};
const ubicacionSchema = z.discriminatedUnion(
  "modalidad",
  [
    z.object({ modalidad: z.enum(["local", "ambos"]), ...conLocalSchema }),
    z.object({
      modalidad: z.literal("consignacion"),
      direccion: nuloSchema,
      mapa_url: nuloSchema,
      zona: textoSchema(2, MAX_ZONA, "Escribe la zona donde atiendes"),
    }),
  ],
  { error: "Indica cómo trabajas" }
);

const responsableSchema = z.object({
  responsable_nombre: textoSchema(3, MAX_RESPONSABLE, "Escribe el nombre del responsable"),
  responsable_cargo: textoSchema(2, MAX_CARGO, "Escribe su cargo"),
  whatsapp: whatsappSchema,
});

const verificacionSchema = z.object({
  rif: rifSchema,
  enlace: z
    .string()
    .transform(normalizarEnlace)
    .pipe(
      z
        .url({ protocol: /^https$/, hostname: z.regexes.domain, error: "Escribe @tucuenta o tu página web" })
        .max(200, "Admite hasta 200 caracteres")
    ),
});

export const declaracionSchema = z.object({
  declaracion: z.literal(true, { error: "Marca la casilla para enviar la solicitud" }),
});

/** Un esquema por paso de la solicitud. El último es el resumen. */
export const PASOS_CONCESIONARIO = [
  negocioSchema,
  ubicacionSchema,
  responsableSchema,
  verificacionSchema,
  declaracionSchema,
] as const;

/** Zod descarta cualquier otra clave (verificacion, user_id…), y la base tampoco permite escribirlas. */
export const concesionarioSchema = negocioSchema.and(ubicacionSchema).and(responsableSchema).and(verificacionSchema);

const correoSchema = z
  .string()
  .trim()
  .pipe(z.email("Escribe un correo válido: tu@correo.com"));

const claveNuevaSchema = z
  .string()
  .min(CLAVE_MIN, `La contraseña debe tener al menos ${CLAVE_MIN} caracteres`)
  .max(72, "La contraseña admite hasta 72 caracteres"); // límite de bcrypt en Supabase

const coinciden = (d: { clave: string; confirmacion: string }) => d.clave === d.confirmacion;
const NO_COINCIDEN = "Las contraseñas no coinciden";

export const soloCorreoSchema = z.object({ correo: correoSchema });

export const accesoSchema = z.object({
  correo: correoSchema,
  // Sin mínimo: decir aquí que es corta daría pistas sobre la contraseña real.
  clave: z.string().min(1, "Escribe tu contraseña"),
});

export const registroSchema = z
  .object({ correo: correoSchema, clave: claveNuevaSchema, confirmacion: z.string() })
  .refine(coinciden, NO_COINCIDEN);

export const nuevaClaveSchema = z
  .object({ clave: claveNuevaSchema, confirmacion: z.string() })
  .refine(coinciden, NO_COINCIDEN);

/** Zod descarta cualquier otra clave (tipo, id…), y la base tampoco permite escribirlas. */
export const perfilSchema = z.object({
  nombre_publico: z.preprocess(
    vacioANull,
    z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 letras")
      .max(MAX_NOMBRE_PUBLICO, `El nombre admite hasta ${MAX_NOMBRE_PUBLICO} caracteres`)
      .nullable()
  ),
  bio: z.preprocess(
    vacioANull,
    z.string().trim().max(MAX_BIO, `La descripción admite hasta ${MAX_BIO} caracteres`).nullable()
  ),
  avatar_url: cloudinaryUrlSchema.max(500).nullable(),
  banner_url: cloudinaryUrlSchema.max(500).nullable(),
});
