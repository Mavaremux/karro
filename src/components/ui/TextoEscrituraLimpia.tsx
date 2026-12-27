import { Fragment, type CSSProperties } from "react";

const MS_LETRA = 220; // igual que .karro-char-in

interface Props {
  texto: string;
  className?: string;
  charDelayMs?: number;
  baseDelayMs?: number;
  /** Tope para la frase completa, sin contar baseDelayMs: las largas escriben más rápido. */
  maxMs?: number;
}

/** Letra por letra, sin cursor ni salto. Agrupa por palabras para no partirlas en móvil. */
export function TextoEscrituraLimpia({
  texto,
  className,
  charDelayMs = 45,
  baseDelayMs = 0,
  maxMs = 1450,
}: Props) {
  const palabras = texto.split(" ").map((p) => Array.from(p));
  const total = palabras.reduce((n, p) => n + p.length, 0);
  const paso = Math.min(charDelayMs, (maxMs - MS_LETRA) / Math.max(total - 1, 1));
  const inicios = palabras.map((_, i) => palabras.slice(0, i).reduce((n, p) => n + p.length, 0));

  return (
    <span className={className}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {palabras.map((letras, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {letras.map((letra, j) => (
                <span
                  key={j}
                  className="karro-char-in"
                  style={{ "--delay": `${Math.round(baseDelayMs + (inicios[i] + j) * paso)}ms` } as CSSProperties}
                >
                  {letra}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
