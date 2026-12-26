"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const MS_POR_AUTO = 5000;

export type AutoSpotlight = {
  id: string;
  nombre: string;
  precio: string;
  ciudad: string;
  foto: string;
};

export function Spotlight({ autos }: { autos: AutoSpotlight[] }) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [encima, setEncima] = useState(false);
  const varios = autos.length > 1;
  // La lista puede encogerse si un auto se vende entre navegaciones.
  const actual = indice % autos.length;

  useEffect(() => {
    if (!varios || pausado || encima) return;
    // Con movimiento reducido solo cambia cuando la persona elige.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndice((actual + 1) % autos.length), MS_POR_AUTO);
    return () => clearTimeout(t);
  }, [actual, autos.length, varios, pausado, encima]);

  return (
    <section
      aria-label="Autos recién publicados"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={() => setEncima(false)}
      className="w-full"
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line bg-card-2">
        {autos.map((auto, i) => (
          <Link
            key={auto.id}
            href={`/autos/${auto.id}`}
            inert={i !== actual}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
              i === actual ? "opacity-100" : "opacity-0"
            )}
          >
            <Image src={auto.foto} alt="" fill unoptimized className="object-cover" />
            {/* Fondo sólido: el precio se lee igual sobre cualquier foto. */}
            <span className="absolute bottom-0 left-0 flex max-w-[85%] flex-col rounded-tr-xl bg-ink px-4 pt-3 pb-3">
              <span className="text-3xl font-bold tracking-tight text-fg tabular-nums">{auto.precio}</span>
              <span className="truncate text-sm text-fg">{auto.nombre}</span>
              <span className="truncate text-xs text-mute">{auto.ciudad}</span>
            </span>
          </Link>
        ))}
      </div>

      {varios && (
        <div className="flex items-center justify-end">
          {autos.map((auto, i) => (
            <button
              key={auto.id}
              type="button"
              aria-label={`Ver ${auto.nombre}`}
              aria-current={i === actual}
              onClick={() => setIndice(i)}
              className="flex h-11 w-11 items-center justify-center"
            >
              <span className={cn("h-1 w-7 rounded-full", i === actual ? "bg-brand" : "bg-line")} />
            </button>
          ))}
          <button
            type="button"
            aria-label={pausado ? "Reanudar rotación" : "Pausar rotación"}
            onClick={() => setPausado(!pausado)}
            className="flex h-11 w-11 items-center justify-center text-mute hover:text-fg motion-reduce:hidden"
          >
            {pausado ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        </div>
      )}
    </section>
  );
}
