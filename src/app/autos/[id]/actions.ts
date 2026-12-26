"use server";

import { createClient } from "@/lib/supabase/server";
import { reporteSchema } from "@/lib/validators";

/** Pública a propósito: no exige sesión. Los límites reales están en 004_reportes.sql. */
export async function reportarVehiculo(id: string, datos: unknown): Promise<string | null> {
  const reporte = reporteSchema.safeParse({ ...Object(datos), vehiculo_id: id });
  if (!reporte.success) return reporte.error.issues[0].message;

  const supabase = await createClient();
  // Sin select(): nadie tiene permiso de leer reportes, ni siquiera el propio.
  const { error } = await supabase.from("reportes").insert({
    vehiculo_id: reporte.data.vehiculo_id,
    motivo: reporte.data.motivo,
    detalle: reporte.data.detalle || null,
  });

  if (!error) return null;
  // P0001: tope diario por anuncio, lanzado por el trigger de 004.
  if (error.code === "P0001") return "Este anuncio ya recibió varios reportes hoy.";
  console.error("Reportar:", error.code, error.message);
  return "No se pudo enviar el reporte. Reintenta más tarde.";
}
