"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface SeccionFicha {
  id: string;
  titulo: string;
}

/** Anclas nativas: el scroll suave (y su excepción por movimiento reducido) sale de globals.css. */
export function VehicleSectionNav({ secciones }: { secciones: SeccionFicha[] }) {
  const [activa, setActiva] = useState(secciones[0]?.id);
  const ids = secciones.map((s) => s.id).join(",");

  useEffect(() => {
    // Franja bajo las barras fijas: la sección que la cruza es la que se está leyendo.
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.find((e) => e.isIntersecting);
        if (visible) setActiva(visible.target.id);
      },
      { rootMargin: "-120px 0px -65% 0px" }
    );
    ids.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    });
    return () => observador.disconnect();
  }, [ids]);

  return (
    // 57px: alto del Header (h-14) más su borde.
    <nav
      aria-label="Secciones de la ficha"
      className="sticky top-[57px] z-20 -mx-4 border-b border-line bg-ink px-4 sm:mx-0 sm:px-0"
    >
      <ul className="flex gap-2.5 overflow-x-auto [scrollbar-width:none] sm:gap-7">
        {secciones.map(({ id, titulo }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={activa === id ? "location" : undefined}
              className={cn(
                "flex min-h-[48px] items-center border-b-2 text-[13px] font-bold sm:text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-fg",
                activa === id ? "border-brand text-fg" : "border-transparent text-mute hover:text-fg"
              )}
            >
              {titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
