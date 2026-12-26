"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { columnasExtra, vehiculoSchema } from "@/lib/validators";

/** Publica un auto del usuario con sesión. Devuelve el error, o null si se publicó. */
export async function publicarVehiculo(datos: unknown): Promise<string | null> {
  const sesionVencida =
    "Tu sesión venció. Inicia sesión en otra pestaña y vuelve a tocar Publicar.";
  // Sin redirect: se perderían los datos y las fotos ya cargadas en el formulario.
  if (!(await getUsuario())) return sesionVencida;

  const auto = vehiculoSchema.safeParse(datos);
  if (!auto.success) return auto.error.issues[0].message;
  const v = auto.data;

  // user_id y estado no se envían: los ponen los default de la tabla y los exige la RLS.
  const supabase = await createClient();
  const { error } = await supabase.from("vehiculos").insert({
    marca: v.marca,
    modelo: v.modelo,
    anio: v.anio,
    precio_usd: v.precio_usd,
    km: v.km ?? null,
    transmision: v.transmision ?? null,
    combustible: v.combustible ?? null,
    ciudad: v.ciudad,
    descripcion: v.descripcion?.trim() || null,
    whatsapp: v.whatsapp,
    imagenes: v.imagenes,
    ...columnasExtra(v),
  });

  if (error) {
    console.error("Publicar:", error.code, error.message);
    return error.code === "PGRST301"
      ? sesionVencida
      : "No se pudo registrar el vehículo. Por favor, intenta de nuevo.";
  }
  revalidatePath("/", "layout");
  return null;
}
