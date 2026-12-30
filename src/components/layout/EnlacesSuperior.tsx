"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { cn, FOCO } from "@/lib/utils";
import { ENLACES, enlaceActivo } from "./enlaces";

/** Recorta la capa de la píldora a la medida del enlace activo. Sin enlace activo, la esconde. */
function colocar(nav: HTMLElement, capa: HTMLElement, animar: boolean) {
  const activo = nav.querySelector<HTMLElement>("[aria-current]");
  // Sin medidas todavía (oculta por debajo de lg): manda el fondo propio del enlace.
  if (nav.offsetWidth === 0) return;
  const visible = capa.style.visibility === "visible";
  // Al aparecer no viene de ningún sitio: se coloca sin deslizarse.
  capa.style.transitionDuration = animar && visible ? "" : "0s";
  if (activo) {
    const derecha = nav.offsetWidth - activo.offsetLeft - activo.offsetWidth;
    capa.style.clipPath = `inset(0 ${derecha}px 0 ${activo.offsetLeft}px round 9999px)`;
  }
  capa.style.visibility = activo ? "visible" : "hidden";
  nav.dataset.medida = "";
}

/** Enlaces de la barra superior. Es lo único del Header que lee la ruta. */
export function EnlacesSuperior() {
  const ruta = usePathname();
  const nav = useRef<HTMLElement>(null);
  const capa = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (nav.current && capa.current) colocar(nav.current, capa.current, true);
  }, [ruta]);

  // La fuente puede llegar después, y al ensanchar la ventana la barra pasa de oculta a visible.
  useLayoutEffect(() => {
    const observador = new ResizeObserver(() => {
      if (nav.current && capa.current) colocar(nav.current, capa.current, false);
    });
    if (nav.current) observador.observe(nav.current);
    return () => observador.disconnect();
  }, []);

  return (
    <nav ref={nav} aria-label="Principal" className="group/nav relative hidden lg:flex">
      {/* Una sola píldora: ocupa toda la barra y clip-path deja ver solo el tramo activo. */}
      <span
        ref={capa}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0 bg-white/10 transition-[clip-path] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
      {ENLACES.map((enlace) => {
        const activo = enlaceActivo(enlace, ruta);
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "relative flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold",
              // El fondo propio cubre el HTML del servidor, hasta que se mide la píldora.
              activo
                ? "bg-white/10 text-white group-data-medida/nav:bg-transparent"
                : "text-fg/75 transition-colors hover:bg-white/5 hover:text-fg",
              FOCO
            )}
          >
            {enlace.label}
          </Link>
        );
      })}
    </nav>
  );
}
