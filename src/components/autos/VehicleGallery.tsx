"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Car, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn, FOCO } from "@/lib/utils";
import type { VehiclePhoto } from "@/types/vehiculo";

const BOTON = cn(
  "flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-fg transition hover:bg-ink active:scale-95 disabled:opacity-30 motion-reduce:transform-none",
  FOCO
);

/** Miniaturas por fila: 4 en móvil y 5 desde sm. Coincide con las columnas de la grilla. */
const VISIBLES_MOVIL = 4;
const VISIBLES = 5;

export function VehicleGallery({ fotos, titulo }: { fotos: VehiclePhoto[]; titulo: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const visor = useRef<HTMLDialogElement>(null);
  const [indice, setIndice] = useState(0);
  const [ampliada, setAmpliada] = useState(false);

  if (fotos.length === 0) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-card-2">
        <Car size={40} className="text-mute" role="img" aria-label="Sin fotos" />
      </div>
    );
  }

  const varias = fotos.length > 1;
  const alt = (i: number) => `${titulo}, foto ${i + 1} de ${fotos.length}`;
  const contador = `${indice + 1}/${fotos.length}`;

  function ir(destino: number, suave = true) {
    if (destino < 0 || destino >= fotos.length) return;
    const el = pista.current;
    setIndice(destino);
    el?.scrollTo({ left: destino * el.clientWidth, behavior: suave ? "smooth" : "instant" });
  }

  function ampliar(i: number) {
    ir(i, false);
    setAmpliada(true);
    visor.current?.showModal();
  }

  const flechas = (
    <>
      <button
        type="button"
        aria-label="Foto anterior"
        disabled={indice === 0}
        onClick={() => ir(indice - 1, !ampliada)}
        className={cn(BOTON, "absolute top-1/2 left-3 -translate-y-1/2")}
      >
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Foto siguiente"
        disabled={indice >= fotos.length - 1}
        onClick={() => ir(indice + 1, !ampliada)}
        className={cn(BOTON, "absolute top-1/2 right-3 -translate-y-1/2")}
      >
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </>
  );

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl bg-card">
        {/* Portada recortada; la foto entera se ve al tocarla. */}
        <div
          ref={pista}
          onScroll={(e) => {
            const el = e.currentTarget;
            if (!ampliada) setIndice(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {fotos.map(({ grande }, i) => (
            <button
              key={`${i}-${grande}`}
              type="button"
              onClick={() => ampliar(i)}
              aria-label={`Ampliar foto ${i + 1}`}
              className="relative aspect-[16/10] w-full shrink-0 cursor-zoom-in snap-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-fg"
            >
              <Image
                src={grande}
                alt={alt(i)}
                fill
                unoptimized
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                className="object-cover"
              />
            </button>
          ))}
        </div>
        {varias && flechas}
        {varias && (
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-lg bg-ink/70 px-2 py-1 text-xs font-bold text-fg tabular-nums">
            {contador}
          </span>
        )}
      </div>

      {varias && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {fotos.slice(0, VISIBLES).map(({ miniatura }, i) => (
            <li key={`${i}-${miniatura}`} className={i >= VISIBLES_MOVIL ? "hidden sm:block" : undefined}>
              <button
                type="button"
                onClick={() => ampliar(i)}
                aria-label={`Ver foto ${i + 1} en grande`}
                className={cn(
                  "relative block aspect-[4/3] w-full overflow-hidden rounded-lg border bg-card-2 transition-colors",
                  i === indice ? "border-fg" : "border-line hover:border-mute",
                  FOCO
                )}
              >
                <Image src={miniatura} alt="" fill unoptimized className="object-cover" />
                {i === VISIBLES_MOVIL - 1 && (
                  <MasFotos cantidad={fotos.length - VISIBLES_MOVIL} className="sm:hidden" />
                )}
                {i === VISIBLES - 1 && <MasFotos cantidad={fotos.length - VISIBLES} />}
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={visor}
        onClose={() => setAmpliada(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") ir(indice - 1, false);
          if (e.key === "ArrowRight") ir(indice + 1, false);
        }}
        aria-label={`Fotos de ${titulo}`}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink text-fg"
      >
        {ampliada && (
          <div className="relative h-full w-full">
            <Image src={fotos[indice].grande} alt={alt(indice)} fill unoptimized className="object-contain" />
            {varias && flechas}
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => visor.current?.close()}
              className={cn(BOTON, "absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3")}
            >
              <X size={22} aria-hidden="true" />
            </button>
            {varias && (
              <span
                aria-live="polite"
                className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm font-bold tabular-nums"
              >
                {contador}
              </span>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

function MasFotos({ cantidad, className }: { cantidad: number; className?: string }) {
  if (cantidad <= 0) return null;
  return (
    <span
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-ink/70 px-1 text-center text-xs font-bold text-fg sm:text-sm",
        className
      )}
    >
      +{cantidad} {cantidad === 1 ? "foto" : "fotos"}
    </span>
  );
}
