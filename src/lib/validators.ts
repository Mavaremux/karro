import { z } from "zod";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CLAVE_MIN,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  MAX_BIO,
  MAX_COLOR,
  MAX_DETALLE_REPORTE,
  MAX_NOMBRE_PUBLICO,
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

const extrasSchema = z.object({
  estado_cauchos: z.preprocess(vacioANull, z.enum(ESTADO_CAUCHOS.map((o) => o.value)).nullable()),
  aire_acondicionado: z.preprocess(vacioANull, z.enum(AIRE_ACONDICIONADO.map((o) => o.value)).nullable()),
  cantidad_duenos: z.preprocess(vacioANull, z.enum(CANTIDAD_DUENOS.map((o) => o.value)).nullable()),
  papeles: z.preprocess(vacioANull, z.enum(PAPELES_OPCIONES.map((o) => o.value)).nullable()),
  llaves: z.preprocess(vacioANull, z.literal(LLAVES_OPCIONES.map((o) => o.value)).nullable()),
  color: z.preprocess(
    vacioANull,
    z
      .string()
      .trim()
      .min(2, "Escribe el color completo")
      .max(MAX_COLOR, `El color admite hasta ${MAX_COLOR} caracteres`)
      // Tres dígitos seguidos no son un color: evita que alguien pegue la placa aquí.
      .regex(/^(?!.*\d{3})/, "Escribe solo el color, nunca la placa")
      .nullable()
  ),
  placa_ultimo_digito: z.preprocess(
    vacioANull,
    z.number({ error: "Usa solo el último dígito de la placa" }).int().min(0).max(9).nullable()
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

/** Esquema zod para validar el formulario completo de publicación */
export const vehiculoSchema = extrasSchema.extend({
  marca: z.string().min(1, "Selecciona una marca"),
  modelo: z.string().trim().min(1, "Escribe el modelo").max(60, "El modelo admite hasta 60 caracteres"),
  anio: z
    .number({ error: "Año inválido" })
    .int()
    .min(1950, "Año mínimo permitido: 1950")
    .max(2100, "Año máximo permitido: 2100"),
  precio_usd: z
    .number({ error: "Precio inválido" })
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
  ciudad: z.string().min(1, "Selecciona una ciudad"),
  descripcion: z.string().max(500, "La descripción admite hasta 500 caracteres").optional(),
  whatsapp: whatsappSchema,
  imagenes: z
    .array(cloudinaryUrlSchema)
    .min(1, "Agrega al menos una foto")
    .max(8, "Máximo 8 fotos permitidas"),
});

export type VehiculoForm = z.infer<typeof vehiculoSchema>;

/**
 * Lo único que el dueño puede editar. Zod descarta cualquier otra clave
 * (user_id, estado, imagenes…), así que nunca llega al update.
 */
export const edicionSchema = vehiculoSchema.pick({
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
});

export const reporteSchema = z.object({
  vehiculo_id: z.uuid("Este anuncio no es válido"),
  motivo: z.enum(["estafa", "datos_falsos", "ya_vendido", "otro"], { error: "Elige un motivo" }),
  detalle: z
    .string()
    .trim()
    .max(MAX_DETALLE_REPORTE, `El detalle admite hasta ${MAX_DETALLE_REPORTE} caracteres`)
    .optional(),
});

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
