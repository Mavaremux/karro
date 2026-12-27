"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const MS_SALIDA = 180;

interface Props {
  prefijo: string;
  palabras: string[];
  className?: string;
  palabraClassName?: string;
  intervaloMs?: number;
}

/** Prefijo fijo y una palabra que cambia. Los lectores de pantalla solo oyen la primera. */
export function TextoIntercambioBlur({
  prefijo,
  palabras,
  className,
  palabraClassName,
  intervaloMs = 2400,
}: Props) {
  const [indice, setIndice] = useState(0);
  const [saliendo, setSaliendo] = useState(false);
  const ranura = useRef<HTMLSpanElement>(null);
  const medida = useRef<HTMLSpanElement>(null);
  const total = palabras.length;

  useEffect(() => {
    if (total < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ciclo: ReturnType<typeof setInterval> | undefined;
    let cambio: ReturnType<typeof setTimeout> | undefined;

    function parar() {
      clearInterval(ciclo);
      clearTimeout(cambio);
      setSaliendo(false);
    }
    function alternar() {
      parar();
      if (document.visibilityState === "hidden") return;
      ciclo = setInterval(() => {
        setSaliendo(true);
        cambio = setTimeout(() => {
          setIndice((i) => (i + 1) % total);
          setSaliendo(false);
        }, MS_SALIDA);
      }, intervaloMs);
    }

    alternar();
    document.addEventListener("visibilitychange", alternar);
    return () => {
      document.removeEventListener("visibilitychange", alternar);
      clearInterval(ciclo);
      clearTimeout(cambio);
    };
  }, [total, intervaloMs]);

  // Cubre el cambio de palabra, la carga de la fuente y el cambio de tamaño de pantalla.
  useEffect(() => {
    const texto = medida.current;
    if (!texto) return;
    const observador = new ResizeObserver(() => {
      if (ranura.current) ranura.current.style.width = `${texto.getBoundingClientRect().width}px`;
    });
    observador.observe(texto);
    return () => observador.disconnect();
  }, []);

  return (
    <span className={className}>
      <span className="sr-only">
        {prefijo} {palabras[0]}
      </span>
      <span aria-hidden="true" className="inline-flex items-baseline gap-[0.26em] whitespace-nowrap">
        <span>{prefijo}</span>
        <span
          ref={ranura}
          className="transition-[width] duration-[380ms] ease-(--ease-focus) motion-reduce:transition-none"
        >
          <span ref={medida} className="inline-block">
            <span
              key={indice}
              className={cn("inline-block", saliendo ? "karro-focus-out" : "karro-focus-in", palabraClassName)}
              style={{ "--dur": saliendo ? `${MS_SALIDA}ms` : "340ms" } as CSSProperties}
            >
              {palabras[indice]}
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
