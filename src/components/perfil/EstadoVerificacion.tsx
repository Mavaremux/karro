import { BadgeCheck, Clock, TriangleAlert } from "lucide-react";
import type { EstadoCuentaConcesionario } from "@/lib/concesionario-estado";
import { cn } from "@/lib/utils";

type EstadoVisible = Exclude<EstadoCuentaConcesionario, "sin_solicitud">;

const TEXTOS: Record<EstadoVisible, { titulo: string; detalle: string; icono: typeof Clock; color: string }> = {
  en_revision: {
    titulo: "Solicitud en revisión",
    detalle:
      "La recibimos y la revisamos a mano. Mientras tanto, tu cuenta funciona como particular y tus anuncios siguen activos.",
    icono: Clock,
    color: "text-brand",
  },
  rechazada: {
    titulo: "Solicitud rechazada",
    detalle: "Corrige tus datos y la revisamos de nuevo. Tu cuenta sigue funcionando como particular.",
    icono: TriangleAlert,
    color: "text-bad",
  },
  aprobada: {
    titulo: "Verificado por KARRO",
    detalle:
      "Tu cuenta de concesionario está activa. Si cambias el nombre comercial o el RIF, vuelve a revisión y pasa a particular mientras tanto.",
    icono: BadgeCheck,
    color: "text-good",
  },
  incompleta: {
    titulo: "Tu solicitud está incompleta",
    detalle: "Agrega el RIF y el Instagram o web de tu negocio para que podamos revisarla.",
    icono: TriangleAlert,
    color: "text-brand",
  },
  sin_datos: {
    titulo: "Faltan los datos de tu negocio",
    detalle:
      "Envíalos para obtener la insignia verde. Mientras los revisamos, tu cuenta pasa a particular.",
    icono: TriangleAlert,
    color: "text-brand",
  },
  desactivada: {
    titulo: "Cuenta de concesionario desactivada",
    detalle: "KARRO devolvió esta cuenta a particular.",
    icono: TriangleAlert,
    color: "text-bad",
  },
};

export function EstadoVerificacion({ estado, motivo }: { estado: EstadoVisible; motivo: string | null }) {
  const { titulo, detalle, icono: Icono, color } = TEXTOS[estado];
  return (
    <div role="status" className="flex gap-3 rounded-xl border border-line bg-card-2 p-3.5 text-sm">
      <Icono size={20} className={cn("shrink-0", color)} aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-bold text-fg">{titulo}</p>
        {estado === "rechazada" && motivo && <p className="mt-1 break-words text-fg">Motivo: {motivo}</p>}
        <p className="mt-1 text-mute">{detalle}</p>
      </div>
    </div>
  );
}
