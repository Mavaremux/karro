import { BadgeCheck, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  tipo: string | null | undefined;
  verificado: boolean;
  /** "sm": etiqueta corta para tarjetas y menús. */
  size?: "sm" | "md";
}

const EXPLICACION_VERIFICADO =
  "Concesionario verificado por volumen: más de 5 vehículos marcados como vendidos en KARRO.";

/** Verificado depende solo de las ventas declaradas: la explicación lo dice siempre. */
export function InsigniaConcesionario({ tipo, verificado, size = "md" }: Props) {
  if (tipo !== "concesionario") return null;

  const Icono = verificado ? BadgeCheck : Building2;
  const corta = size === "sm";
  const etiqueta = verificado ? (corta ? "Verificado" : "Concesionario verificado") : "Concesionario";
  const explicacion = verificado ? EXPLICACION_VERIFICADO : "Cuenta de concesionario";

  return (
    <span
      role="img"
      aria-label={explicacion}
      title={explicacion}
      className={cn(
        "inline-flex items-center rounded-lg border font-bold whitespace-nowrap",
        corta ? "gap-1 px-1.5 py-0.5 text-[11px]" : "gap-1.5 px-2 py-1 text-xs",
        verificado ? "border-good/30 bg-good/10 text-good" : "border-brand/25 bg-brand/10 text-fg"
      )}
    >
      <Icono size={corta ? 12 : 14} className={verificado ? undefined : "text-brand"} aria-hidden="true" />
      {etiqueta}
    </span>
  );
}
