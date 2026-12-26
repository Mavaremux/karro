"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Car, ChevronLeft, ChevronRight, X } from "lucide-react";

const BOTON =
  "flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-fg transition active:scale-95 disabled:opacity-30";

export function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const visor = useRef<HTMLDialogElement>(null);
  const [indice, setIndice] = useState(0);
  const [ampliada, setAmpliada] = useState(false);

  if (fotos.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center bg-card-2">
        <Car size={40} className="text-mute" aria-label="Sin fotos" />
      </div>
    );
  }

  const varias = fotos.length > 1;
  const alt = (i: number) => `${titulo}, foto ${i + 1} de ${fotos.length}`;
  const contador = `${indice + 1}/${fotos.length}`;

  function ir(destino: number, suave = true) {
    const el = pista.current;
    setIndice(destino);
    el?.scrollTo({ left: destino * el.clientWidth, behavior: suave ? "smooth" : "instant" });
  }

  function ampliar() {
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
        className={`${BOTON} absolute top-1/2 left-2 -translate-y-1/2`}
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        aria-label="Foto siguiente"
        disabled={indice >= fotos.length - 1}
        onClick={() => ir(indice + 1, !ampliada)}
        className={`${BOTON} absolute top-1/2 right-2 -translate-y-1/2`}
      >
        <ChevronRight size={22} />
      </button>
    </>
  );

  return (
    <div className="relative bg-card">
      {/* Portada recortada a 4:3; la foto entera se ve al tocarla. */}
      <div
        ref={pista}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!ampliada) setIndice(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {fotos.map((foto, i) => (
          <button
            key={`${i}-${foto}`}
            type="button"
            onClick={ampliar}
            aria-label={`Ampliar foto ${i + 1}`}
            className="relative aspect-[4/3] w-full shrink-0 snap-center"
          >
            <Image
              src={foto}
              alt={alt(i)}
              fill
              unoptimized
              loading={i === 0 ? "eager" : "lazy"}
              className="object-cover"
            />
          </button>
        ))}
      </div>
      {varias && flechas}
      <span className="pointer-events-none absolute right-3 bottom-3 rounded-lg bg-ink/70 px-2 py-1 text-xs font-bold text-fg">
        {varias ? `${contador} · ` : ""}Toca para ampliar
      </span>

      <dialog
        ref={visor}
        onClose={() => setAmpliada(false)}
        aria-label={`Fotos de ${titulo}`}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink text-fg"
      >
        {ampliada && (
          <div className="relative h-full w-full">
            <Image src={fotos[indice]} alt={alt(indice)} fill unoptimized className="object-contain" />
            {varias && flechas}
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => visor.current?.close()}
              className={`${BOTON} absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3`}
            >
              <X size={22} />
            </button>
            {varias && (
              <span className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm font-bold">
                {contador}
              </span>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
