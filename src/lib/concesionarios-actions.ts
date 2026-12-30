"use server";

import { estadoCuenta, type EstadoCuentaConcesionario } from "@/lib/concesionario-estado";
import { obtenerMiConcesionario, obtenerMiPerfil } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { concesionarioSchema, declaracionSchema } from "@/lib/validators";
import type { DatosConcesionario, MiConcesionario } from "@/types/vehiculo";

export type EstadoConcesionario =
  | { estado: "sin_sesion" }
  | { estado: "error" }
  /** negocio null: nunca envió los datos. */
  | { estado: EstadoCuentaConcesionario; negocio: MiConcesionario | null };

/** Lo pide el modal al abrirse: así ninguna página paga estas consultas por adelantado. */
export async function consultarEstadoConcesionario(): Promise<EstadoConcesionario> {
  if (!(await getUsuario())) return { estado: "sin_sesion" };

  const [perfil, negocio] = await Promise.all([obtenerMiPerfil(), obtenerMiConcesionario()]);
  if (perfil === undefined || negocio === undefined) return { estado: "error" };
  return { estado: estadoCuenta(perfil?.tipo ?? "particular", negocio?.verificacion ?? null), negocio };
}

/**
 * Envía o corrige la solicitud propia. La base decide si queda en revisión, y solo KARRO la aprueba:
 * tipo, verificacion y user_id no se envían, y tampoco hay permiso para hacerlo.
 */
export async function guardarConcesionario(datos: unknown): Promise<string | null> {
  const user = await getUsuario();
  if (!user) return "Tu sesión venció. Inicia sesión y vuelve a intentar.";

  const declaracion = declaracionSchema.safeParse(datos);
  if (!declaracion.success) return declaracion.error.issues[0].message;
  const negocio = concesionarioSchema.safeParse(datos);
  if (!negocio.success) return negocio.error.issues[0].message;
  const fila: DatosConcesionario = negocio.data;

  const supabase = await createClient();
  const actualizado = await supabase
    .from("negocios_concesionario")
    .update(fila)
    .eq("user_id", user.id)
    .select("user_id");
  const { error } =
    actualizado.error || actualizado.data.length > 0
      ? actualizado
      : await supabase.from("negocios_concesionario").insert(fila);

  if (!error) return null;
  if (error.hint === "correo_sin_confirmar") return "Confirma tu correo antes de enviar la solicitud.";
  console.error("Guardar concesionario:", error.code, error.message);
  return "No se pudo guardar. Reintenta.";
}
