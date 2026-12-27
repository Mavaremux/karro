"use client";

import { useEffect, useRef } from "react";

/**
 * Retiene las animaciones de texto que contiene hasta que entran en pantalla.
 * El servidor las envía ya activas: sin JavaScript, o si carga tarde, el texto se ve.
 * Solo se ocultan aquí, y únicamente si todavía están por debajo de la pantalla.
 */
export function ActivarEnViewport({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.espera = "";
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        delete el.dataset.espera;
        observador.disconnect();
      },
      { threshold: 0.2 }
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      delete el.dataset.espera;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
