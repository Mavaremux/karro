"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MS_SALIDA = 380; // igual que .karro-focus-out
const MS_PAUSA = 80;

interface Props {
  palabras: string[];
  className?: string;
  /** Ciclo completo: entrada, lectura, salida y pausa. */
  intervaloMs?: number;
}

/**
 * Una frase que cambia sin cruzarse con la anterior: visible → saliendo → pausa → entra la
 * siguiente. Solo hay una montada a la vez. Es decorativo: quien lo usa pone el texto accesible.
 */
export function TextoIntercambioBlur({ palabras, className, intervaloMs = 4400 }: Props) {
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState<"visible" | "saliendo" | "pausa">("visible");
  const ranura = useRef<HTMLSpanElement>(null);
  const medida = useRef<HTMLSpanElement>(null);
  const total = palabras.length;

  useEffect(() => {
    if (total < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let espera: ReturnType<typeof setTimeout> | undefined;

    function leer() {
      setFase("visible");
      espera = setTimeout(salir, intervaloMs - MS_SALIDA - MS_PAUSA);
    }
    function salir() {
      setFase("saliendo");
      espera = setTimeout(pausar, MS_SALIDA);
    }
    // La siguiente ya está en su sitio, invisible: la ranura toma su ancho antes de que entre.
    function pausar() {
      setIndice((i) => (i + 1) % total);
      setFase("pausa");
      espera = setTimeout(leer, MS_PAUSA);
    }
    function alCambiarVisibilidad() {
      clearTimeout(espera);
      if (document.visibilityState === "visible") leer();
    }

    alCambiarVisibilidad();
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      clearTimeout(espera);
    };
  }, [total, intervaloMs]);

  // Cubre el cambio de palabra, la carga de la fuente y el cambio de tamaño de pantalla.
  useEffect(() => {
    const texto = medida.current;
    if (!texto) return;
    const observador = new ResizeObserver(() => {
      if (ranura.current) ranura.current.style.width = `${texto.offsetWidth}px`;
    });
    observador.observe(texto);
    return () => observador.disconnect();
  }, []);

  return (
    // Centrada y sin overflow-hidden: ni la cursiva ni el halo del desenfoque se cortan.
    <span
      ref={ranura}
      aria-hidden="true"
      className={cn(
        "inline-flex justify-center whitespace-nowrap transition-[width] duration-[560ms] ease-(--ease-focus) motion-reduce:transition-none",
        className
      )}
    >
      <span ref={medida} className="shrink-0">
        <span
          key={indice}
          className={cn(
            "inline-block",
            fase === "visible" && "karro-focus-in",
            fase === "saliendo" && "karro-focus-out",
            fase === "pausa" && "opacity-0"
          )}
        >
          {palabras[indice]}
        </span>
      </span>
    </span>
  );
}
