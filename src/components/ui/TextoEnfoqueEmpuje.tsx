import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface Props {
  base: string;
  extension: string;
  className?: string;
  extensionClassName?: string;
  delayExtensionMs?: number;
}

/**
 * Entra la base enfocándose; luego la extensión, que abre su ancho y empuja la base.
 * En un contenedor centrado la frase queda centrada en todo momento.
 * Solo CSS: sin JavaScript se ve completa. La extensión no usa overflow-hidden, así
 * que el halo del desenfoque nunca se corta. Pensado para frases que caben en una línea.
 */
export function TextoEnfoqueEmpuje({
  base,
  extension,
  className,
  extensionClassName,
  delayExtensionMs = 680,
}: Props) {
  const retardo = { "--delay": `${delayExtensionMs}ms` } as CSSProperties;

  return (
    <span className={className}>
      <span className="sr-only">
        {base} {extension}
      </span>
      <span aria-hidden="true" className="inline-flex items-baseline whitespace-nowrap">
        <span className="karro-focus-in [--dur:650ms]">{base}</span>
        <span className="karro-expandir inline-grid" style={retardo}>
          {/* El espacio va dentro: cerrada, la extensión no descentra la base. */}
          <span className={cn("karro-focus-in min-w-0 [--dur:820ms] pl-[0.26em]", extensionClassName)}>{extension}</span>
        </span>
      </span>
    </span>
  );
}
