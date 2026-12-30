"use client";

import { useEffect, useRef, useState } from "react";
import { KAR, MATRIZ_RUEDA, RO, RUEDA, VISTA_LOGO } from "./KarroLogo";

/** La entrada más larga de la portada tras la cortina (finale: 650ms + 1500ms). */
const ESPERA_ENTRADAS_MS = 2500;

/**
 * Cortina de entrada, una vez por pestaña. La animación es solo CSS (globals.css): corre desde
 * el primer pintado y se retira sola aunque el JavaScript tarde. Aquí solo se desmonta.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [terminado, setTerminado] = useState(false);

  // Ya retirada la cortina y terminadas las entradas, las siguientes pantallas no esperan nada.
  // No antes: acortar el delay de una animación en curso la haría saltar.
  useEffect(() => {
    if (!terminado) return;
    const espera = setTimeout(() => {
      document.documentElement.dataset.preloaderVisto = "";
    }, ESPERA_ENTRADAS_MS);
    return () => clearTimeout(espera);
  }, [terminado]);

  useEffect(() => {
    let vigente = true;
    // Sin animaciones (ya vista o movimiento reducido) la lista llega vacía y se desmonta al momento.
    const animaciones = ref.current?.getAnimations() ?? [];
    Promise.allSettled(animaciones.map((a) => a.finished)).then(() => {
      if (vigente) setTerminado(true);
    });
    return () => {
      vigente = false;
    };
  }, []);

  if (terminado) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="karro-preloader fixed inset-0 z-[100] flex items-center justify-center bg-brand"
    >
      {/* Con estas alturas la rueda mide 36px en móvil y 44px desde sm. */}
      <svg viewBox={VISTA_LOGO} focusable="false" className="h-12 w-auto shrink-0 overflow-visible sm:h-15">
        <path className="karro-preloader-letras fill-ink" d={KAR} />
        <path className="karro-preloader-letras fill-white [--delay:60ms]" d={RO} />
        <g transform={MATRIZ_RUEDA}>
          <path className="karro-preloader-rueda fill-white" fillRule="evenodd" d={RUEDA} />
        </g>
      </svg>
    </div>
  );
}
