import type { MiConcesionario } from "@/types/vehiculo";

const TEXTOS: Record<MiConcesionario["verificacion"], { titulo: string; detalle: string }> = {
  sin_solicitar: {
    titulo: "Aún sin insignia verde",
    detalle: "Agrega tu RIF en los datos del negocio y revisamos tu cuenta.",
  },
  pendiente: {
    titulo: "Verificación en revisión",
    detalle: "Revisamos cada negocio a mano. Mientras tanto, tu cuenta funciona completa.",
  },
  aprobada: {
    titulo: "Concesionario verificado",
    detalle: "Si cambias el nombre comercial o el RIF, lo revisamos de nuevo y la insignia se quita mientras tanto.",
  },
  rechazada: {
    titulo: "No pudimos verificar tu negocio",
    detalle: "Corrige tus datos y lo revisamos de nuevo.",
  },
};

const SIN_DATOS = {
  titulo: "Faltan los datos de tu negocio",
  detalle: "Complétalos para que aparezcan en tus fichas y puedas pedir la insignia verde.",
};

export function EstadoVerificacion({ negocio }: { negocio: MiConcesionario | null }) {
  const { titulo, detalle } = negocio ? TEXTOS[negocio.verificacion] : SIN_DATOS;
  return (
    <div role="status" className="rounded-xl border border-line bg-card-2 p-3.5 text-sm">
      <p className="font-bold text-fg">{titulo}</p>
      {negocio?.verificacion === "rechazada" && negocio.motivo_rechazo && (
        <p className="mt-1 break-words text-fg">{negocio.motivo_rechazo}</p>
      )}
      <p className="mt-1 text-mute">{detalle}</p>
    </div>
  );
}
