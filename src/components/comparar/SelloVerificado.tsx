import { BadgeCheck } from "lucide-react";

/** Va dentro del texto, después del nombre: si no cabe pasa a la línea siguiente sin partir palabras. */
export function SelloVerificado() {
  return (
    <span role="img" aria-label="Concesionario verificado por KARRO" title="Concesionario verificado por KARRO">
      <BadgeCheck size={16} className="ml-1 inline align-text-bottom text-good" aria-hidden="true" />
    </span>
  );
}
