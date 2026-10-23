import { z } from "zod";

/** Esquema zod para validar el formulario de publicación completo */
export const vehiculoSchema = z.object({
  marca: z.string().min(1, "Selecciona una marca"),
  modelo: z.string().min(1, "Escribe el modelo").max(60),
  anio: z
    .number({ error: "Año inválido" })
    .int()
    .min(1990, "Año mínimo 1990")
    .max(new Date().getFullYear() + 1, "Año inválido"),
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
    .regex(/^\+?[\d\s\-()]+$/, "Solo números y +"),
  imagenes: z
    .array(z.string().url())
    .min(1, "Agrega al menos una foto"),
});

export type VehiculoForm = z.infer<typeof vehiculoSchema>;
