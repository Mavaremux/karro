"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { obtenerLimitesCuenta } from "@/lib/constants";
import { obtenerMiPerfil } from "@/lib/perfil";
import { FALLO_PUBLICAR, resultadoPublicar, SESION_VENCIDA, type ResultadoPublicar } from "@/lib/publicar";
import { columnasExtra, crearVehiculoSchema } from "@/lib/validators";

/** Publica un auto del usuario con sesión. */
export async function publicarVehiculo(datos: unknown): Promise<ResultadoPublicar> {
  // Sin redirect: se perderían los datos y las fotos ya cargadas en el formulario.
  if (!(await getUsuario())) return { ok: false, error: SESION_VENCIDA };

  const perfil = await obtenerMiPerfil();
  if (perfil === undefined) return { ok: false, error: FALLO_PUBLICAR }; // sin el tipo de cuenta no se sabe el límite de fotos

  const auto = crearVehiculoSchema(obtenerLimitesCuenta(perfil?.tipo).maxFotos).safeParse(datos);
  if (!auto.success) return { ok: false, error: auto.error.issues[0].message };
  const v = auto.data;

  // user_id y estado no se envían: los ponen los default de la tabla y los exige la RLS.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .insert({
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
    })
    .select("id")
    .single<{ id: string }>();

  if (error) console.error("Publicar:", error.code, error.message);
  else revalidatePath("/", "layout");
  return resultadoPublicar(data, error);
}
