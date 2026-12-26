"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImageOff, Star } from "lucide-react";
import { cn, urlImagen } from "@/lib/utils";

interface Props {
  fotos: string[];
  onChange: (fotos: string[]) => void;
  /** El orden difiere del guardado. */
  cambiado: boolean;
}

const BOTON =
  "flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line bg-card-2 text-xs font-bold text-fg active:bg-card disabled:opacity-40";

/** Reordena las fotos ya guardadas. La posición 0 es la portada en toda la app. */
export function OrdenadorFotos({ fotos, onChange, cambiado }: Props) {
  const [anuncio, setAnuncio] = useState("");

  function mover(e: React.MouseEvent<HTMLButtonElement>, desde: number, hasta: number) {
    const orden = [...fotos];
    const [foto] = orden.splice(desde, 1);
    orden.splice(hasta, 0, foto);
    onChange(orden);
    setAnuncio(hasta === 0 ? "La foto ahora es la portada" : `Foto movida a la posición ${hasta + 1}`);
    // Al mover el nodo en el DOM se pierde el foco: se devuelve al mismo botón.
    const boton = e.currentTarget;
    requestAnimationFrame(() => boton.focus({ preventScroll: true }));
  }

  if (fotos.length === 0) return null;

  return (
    <section aria-labelledby="orden-fotos" className="flex flex-col gap-3">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 id="orden-fotos" className="text-sm font-bold text-fg">
            Fotos
          </h2>
          {cambiado && <span className="text-xs font-semibold text-brand">Cambios sin guardar</span>}
        </div>
        <p className="text-xs text-mute">La primera foto es la portada del anuncio.</p>
      </div>

      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {fotos.map((url, i) => {
          const miniatura = urlImagen(url, "f_auto,q_auto,c_fill,w_400,h_300");
          return (
            <li
              key={url}
              className={cn(
                "flex flex-col overflow-hidden rounded-xl border bg-card",
                i === 0 ? "border-brand/60" : "border-line"
              )}
            >
              <div className="relative flex aspect-[4/3] items-center justify-center bg-card-2">
                {miniatura ? (
                  <Image src={miniatura} alt={`Foto ${i + 1}`} fill unoptimized className="object-cover" />
                ) : (
                  <ImageOff size={24} className="text-mute" aria-label="Foto no disponible" />
                )}
                <span className="absolute top-1.5 left-1.5 flex h-6 min-w-6 items-center justify-center rounded-md bg-ink/80 px-1.5 text-xs font-bold text-fg tabular-nums">
                  {i + 1}
                </span>
                {i === 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-6 items-center rounded-md bg-brand px-1.5 text-xs font-bold text-black">
                    Portada
                  </span>
                )}
              </div>
              {fotos.length > 1 && (
                <div className="grid grid-cols-2 gap-1.5 p-1.5">
                  <button
                    type="button"
                    aria-label="Mover foto a la izquierda"
                    disabled={i === 0}
                    onClick={(e) => mover(e, i, i - 1)}
                    className={BOTON}
                  >
                    <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover foto a la derecha"
                    disabled={i === fotos.length - 1}
                    onClick={(e) => mover(e, i, i + 1)}
                    className={BOTON}
                  >
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  {i > 0 && (
                    <button
                      type="button"
                      aria-label={`Usar foto ${i + 1} como portada`}
                      onClick={(e) => mover(e, i, 0)}
                      className={cn(BOTON, "col-span-2")}
                    >
                      <Star size={14} className="text-brand" aria-hidden="true" />
                      Portada
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p role="status" className="sr-only">
        {anuncio}
      </p>
    </section>
  );
}
