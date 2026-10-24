import { z } from "zod";

/**
 * Validador estricto para URLs de Cloudinary:
 * - Debe ser HTTPS
 * - Hostname obligatorio: res.cloudinary.com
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
          parsed.hostname === "res.cloudinary.com"
        );
      } catch {
        return false;
      }
    },
    { message: "La imagen debe estar alojada en Cloudinary (HTTPS)" }
  );

/** Esquema zod para validar el formulario completo de publicación */
export const vehiculoSchema = z.object({
  marca: z.string().min(1, "Selecciona una marca"),
  modelo: z.string().min(1, "Escribe el modelo").max(60),
  anio: z
    .number({ error: "Año inválido" })
    .int()
    .min(1950, "Año mínimo permitido: 1950")
    .max(2100, "Año máximo permitido: 2100"),
  precio_usd: z
    .number({ error: "Precio inválido" })
    .int()
    .positive("El precio debe ser mayor a 0"),
  km: z.number().int().min(0).optional(),
  transmision: z.enum(["manual", "automatica"]).optional(),
  combustible: z
    .enum(["gasolina", "diesel", "hibrido", "electrico", "gas"])
    .optional(),
  ciudad: z.string().min(1, "Selecciona una ciudad"),
  descripcion: z.string().max(500).optional(),
  whatsapp: z
    .string()
    .min(7, "WhatsApp inválido")
    .regex(/^\+?[\d\s\-()]+$/, "Formato de WhatsApp no válido"),
  imagenes: z
    .array(cloudinaryUrlSchema)
    .min(1, "Agrega al menos una foto")
    .max(8, "Máximo 8 fotos permitidas"),
});

export type VehiculoForm = z.infer<typeof vehiculoSchema>;
