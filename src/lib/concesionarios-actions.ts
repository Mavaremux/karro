"use server";

import { obtenerMiConcesionario, obtenerMiPerfil } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { concesionarioSchema } from "@/lib/validators";
import type { DatosConcesionario, MiConcesionario } from "@/types/vehiculo";

export type EstadoConcesionario =
  | { estado: "sin_sesion" | "particular" | "desactivada" | "error" }
  /** negocio null: cuenta activada antes de que se pidieran estos datos. */
  | { estado: "concesionario"; negocio: MiConcesionario | null };

/** Lo pide el modal al abrirse: así ninguna página paga estas consultas por adelantado. */
export async function consultarEstadoConcesionario(): Promise<EstadoConcesionario> {
  if (!(await getUsuario())) return { estado: "sin_sesion" };

  const [perfil, negocio] = await Promise.all([obtenerMiPerfil(), obtenerMiConcesionario()]);
  if (perfil === undefined || negocio === undefined) return { estado: "error" };
  if (perfil?.tipo === "concesionario") return { estado: "concesionario", negocio };
  // Conserva sus datos, pero KARRO la devolvió a particular.
  return { estado: negocio ? "desactivada" : "particular" };
}

/**
 * Crea o actualiza el negocio propio. La base activa la cuenta en el alta y decide la verificación:
 * tipo, verificacion y user_id no se envían, y tampoco hay permiso para hacerlo.
 */
export async function guardarConcesionario(datos: unknown): Promise<string | null> {
  const user = await getUsuario();
  if (!user) return "Tu sesión venció. Inicia sesión y vuelve a intentar.";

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
  if (error.hint === "correo_sin_confirmar") return "Confirma tu correo antes de activar la cuenta.";
  console.error("Guardar concesionario:", error.code, error.message);
  return "No se pudo guardar. Reintenta.";
}
