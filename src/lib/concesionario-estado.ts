import type { MiConcesionario, Perfil } from "@/types/vehiculo";

/** Cómo está la cuenta de concesionario de una persona, tal como se le explica. */
export type EstadoCuentaConcesionario =
  | "sin_solicitud"
  /** Fila anterior a 011, sin RIF o sin enlace. */
  | "incompleta"
  | "en_revision"
  | "rechazada"
  | "aprobada"
  /** Aprobada, pero KARRO la devolvió a particular desde el dashboard. */
  | "desactivada"
  /** Concesionario de antes de que se pidieran los datos del negocio. */
  | "sin_datos";

export function estadoCuenta(
  tipo: Perfil["tipo"],
  verificacion: MiConcesionario["verificacion"] | null
): EstadoCuentaConcesionario {
  switch (verificacion) {
    case null:
      return tipo === "concesionario" ? "sin_datos" : "sin_solicitud";
    case "sin_solicitar":
      return "incompleta";
    case "pendiente":
      return "en_revision";
    case "rechazada":
      return "rechazada";
    case "aprobada":
      return tipo === "concesionario" ? "aprobada" : "desactivada";
  }
}

const soloRif = (v: string | null) => (v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Misma regla que validar_negocio_concesionario() en 011: sirve para avisar antes de guardar. */
export function vuelveARevision(
  antes: Pick<MiConcesionario, "verificacion" | "nombre_comercial" | "rif">,
  ahora: { nombre_comercial: string; rif: string }
): boolean {
  return (
    antes.verificacion === "aprobada" &&
    (antes.nombre_comercial !== ahora.nombre_comercial.trim() || soloRif(antes.rif) !== soloRif(ahora.rif))
  );
}
