import Link from "next/link";
import { RUEDA } from "@/components/ui/KarroLogo";
import { TextoIntercambioBlur } from "@/components/ui/TextoIntercambioBlur";
import { ANCLA_AUTOS, type Filtros } from "@/lib/filtros";
import { HeroSearch } from "./HeroSearch";

const REMATES = ["tu historia.", "tu camino.", "tu viaje."];
const ESQUINAS = [
  "top-5 left-5 border-t border-l",
  "top-5 right-5 border-t border-r",
  "bottom-5 left-5 border-b border-l",
  "right-5 bottom-5 border-r border-b",
];

export function HeroSection({ filtros }: { filtros: Filtros }) {
  return (
    // Descuenta el Header (3.5rem + borde) y la BottomNav, que también es fija en desktop.
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem-1px-var(--nav-alto))] flex-col items-center justify-center overflow-hidden px-5 py-12 text-center sm:px-6 lg:py-9">
      <Atmosfera />

      {/* El min() mantiene cada línea entera a 320px y cede altura en pantallas bajas. */}
      <h1 className="karro-display text-[min(12.16vw,13svh,clamp(2.85rem,9.2vw,6.8rem))] text-fg">
        <span className="sr-only">donde empieza tu historia.</span>
        <span aria-hidden="true" className="flex flex-col items-center whitespace-nowrap">
          <span className="karro-focus-in">donde empieza</span>
          <TextoIntercambioBlur palabras={REMATES} className="text-brand" />
        </span>
      </h1>

      <p className="karro-focus-in mt-6 max-w-[54ch] text-sm leading-relaxed text-mute [--delay:340ms] sm:mt-8 sm:text-base">
        El punto de encuentro para comprar y vender carros en Venezuela, directo con quien los maneja. Sin
        intermediarios ni comisiones.
      </p>

      <div className="mt-9 w-full max-w-2xl sm:mt-11 lg:mt-10">
        <HeroSearch filtros={filtros} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-5">
        <a
          href={`#${ANCLA_AUTOS}`}
          className="flex min-h-[44px] items-center px-4 text-sm font-bold text-mute transition-colors hover:text-fg"
        >
          Explorar catálogo&nbsp;<span aria-hidden="true">↓</span>
        </a>
        <Link
          href="/publicar"
          className="flex min-h-[44px] items-center rounded-xl border border-white/15 bg-white/[0.03] px-5 text-sm font-bold text-fg transition-colors hover:bg-white/[0.07] active:bg-white/10"
        >
          Publicar mi carro gratis
        </Link>
      </div>
    </section>
  );
}

/** Fondo decorativo en CSS puro. Solo se mueve la rueda, y solo con transform. */
function Atmosfera() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
      <div className="portada-luz absolute inset-0" />
      <div className="portada-cuadricula absolute inset-0" />
      <svg
        viewBox="-100 -100 200 200"
        className="karro-wheel-drift absolute top-1/2 left-1/2 -mt-[24rem] -ml-[16rem] h-[48rem] w-[48rem] fill-fg opacity-[0.015]"
      >
        <path fillRule="evenodd" d={RUEDA} />
      </svg>
      <div className="bg-noise absolute inset-0" />
      {ESQUINAS.map((lados) => (
        <span key={lados} className={`absolute hidden h-3 w-3 border-white/15 md:block ${lados}`} />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}
