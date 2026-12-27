"use server";

import { obtenerMisEstadisticas } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { solicitudConcesionarioSchema } from "@/lib/validators";

export type EstadoConcesionario =
  | { estado: "sin_sesion" | "puede_solicitar" | "en_revision" | "error" }
  | { estado: "concesionario"; vendidos: number | null };

/** Lo pide el modal al abrirse: así ninguna página paga estas consultas por adelantado. */
export async function consultarEstadoConcesionario(): Promise<EstadoConcesionario> {
  const user = await getUsuario();
  if (!user) return { estado: "sin_sesion" };

  const supabase = await createClient();
  const [perfil, solicitud] = await Promise.all([
    supabase.from("perfiles").select("tipo").eq("id", user.id).maybeSingle<{ tipo: string }>(),
    supabase
      .from("solicitudes_concesionario")
      .select("id")
      .eq("user_id", user.id)
      .eq("estado", "pendiente")
      .maybeSingle<{ id: string }>(),
  ]);

  if (perfil.data?.tipo === "concesionario") {
    return { estado: "concesionario", vendidos: (await obtenerMisEstadisticas())?.vendidos_total ?? null };
  }
  const error = perfil.error ?? solicitud.error;
  if (error) {
    console.error("Estado de concesionario:", error.code, error.message);
    return { estado: "error" };
  }
  return { estado: solicitud.data ? "en_revision" : "puede_solicitar" };
}

/** Solo registra la solicitud: el tipo de cuenta se cambia a mano desde el dashboard. */
export async function solicitarCuentaConcesionario(datos: unknown): Promise<string | null> {
  const actual = await consultarEstadoConcesionario();
  if (actual.estado === "sin_sesion") return "Tu sesión venció. Inicia sesión y vuelve a intentar.";
  if (actual.estado === "concesionario") return "Tu cuenta ya es de concesionario.";
  if (actual.estado === "en_revision") return "Ya tienes una solicitud en revisión.";

  const solicitud = solicitudConcesionarioSchema.safeParse(datos);
  if (!solicitud.success) return solicitud.error.issues[0].message;
  const s = solicitud.data;

  // user_id y estado los pone la base; ni siquiera hay permiso para enviarlos.
  const supabase = await createClient();
  const { error } = await supabase.from("solicitudes_concesionario").insert({
    nombre_comercial: s.nombre_comercial,
    ciudad: s.ciudad,
    whatsapp: s.whatsapp,
    rif: s.rif,
    nota: s.nota,
  });

  if (error?.code === "23505") return "Ya tienes una solicitud en revisión.";
  if (error) {
    console.error("Solicitud de concesionario:", error.code, error.message);
    return "No se pudo enviar la solicitud. Reintenta.";
  }
  return null;
}
