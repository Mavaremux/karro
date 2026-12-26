"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Car, ChevronLeft, ChevronRight } from "lucide-react";

export function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const [indice, setIndice] = useState(0);

  if (fotos.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center bg-card-2">
        <Car size={40} className="text-mute" aria-label="Sin fotos" />
      </div>
    );
  }

  function ir(destino: number) {
    const el = pista.current;
    if (el) el.scrollTo({ left: destino * el.clientWidth, behavior: "smooth" });
  }

  const flecha =
    "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 text-fg disabled:hidden";

  return (
    <div className="relative bg-card">
      <div
        ref={pista}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndice(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {fotos.map((foto, i) => (
          <div key={foto} className="relative aspect-[4/3] w-full shrink-0 snap-center">
            <Image
              src={foto}
              alt={`${titulo}, foto ${i + 1} de ${fotos.length}`}
              fill
              unoptimized
              loading={i === 0 ? "eager" : "lazy"}
              className="object-contain"
            />
          </div>
        ))}
      </div>
      {fotos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Foto anterior"
            disabled={indice === 0}
            onClick={() => ir(indice - 1)}
            className={`${flecha} left-2`}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            aria-label="Foto siguiente"
            disabled={indice >= fotos.length - 1}
            onClick={() => ir(indice + 1)}
            className={`${flecha} right-2`}
          >
            <ChevronRight size={22} />
          </button>
          <span className="absolute right-3 bottom-3 rounded-lg bg-ink/70 px-2 py-1 text-xs font-bold text-fg">
            {indice + 1}/{fotos.length}
          </span>
        </>
      )}
    </div>
  );
}
