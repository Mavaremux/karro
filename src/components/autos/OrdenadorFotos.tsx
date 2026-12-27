"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Camera, ImageOff, Star, Trash2 } from "lucide-react";
import { subirImagen } from "@/lib/cloudinary";
import { cn, urlImagen } from "@/lib/utils";

interface Props {
  fotos: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  /** Difieren de las guardadas. */
  cambiado: boolean;
  maxFotos: number;
  onSubiendo: (subiendo: boolean) => void;
}

/** Subidas simultáneas: más saturan un teléfono modesto. */
const SIMULTANEAS = 3;

const BOTON =
  "flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line bg-card-2 text-xs font-bold text-fg active:bg-card disabled:opacity-40";

/** Agrega, quita y reordena las fotos de un anuncio. La posición 0 es la portada en toda la app. */
export function OrdenadorFotos({ fotos, onChange, cambiado, maxFotos, onSubiendo }: Props) {
  const [anuncio, setAnuncio] = useState("");
  const [faltan, setFaltan] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const control = useRef<AbortController | null>(null);
  useEffect(() => () => control.current?.abort(), []);

  async function agregar(archivos: File[]) {
    setError(null);
    if (fotos.length + archivos.length > maxFotos) {
      setError(`Máximo ${maxFotos} fotos: puedes agregar ${Math.max(0, maxFotos - fotos.length)} más.`);
      return;
    }
    const aborto = new AbortController();
    control.current = aborto;
    const cola = [...archivos];
    let fallo: string | null = null;
    setFaltan(cola.length);
    onSubiendo(true);

    async function trabajar() {
      for (let archivo = cola.shift(); archivo && !aborto.signal.aborted; archivo = cola.shift()) {
        try {
          const url = await subirImagen(archivo, { signal: aborto.signal });
          onChange((previas) => [...previas, url]);
        } catch (err) {
          fallo = err instanceof Error ? err.message : "No se pudo subir la foto.";
        }
        setFaltan((n) => n - 1);
      }
    }
    await Promise.all(Array.from({ length: SIMULTANEAS }, trabajar));
    if (aborto.signal.aborted) return;
    setError(fallo);
    onSubiendo(false);
  }

  function quitar(i: number) {
    onChange(fotos.filter((_, j) => j !== i));
    setAnuncio(`Foto ${i + 1} quitada`);
  }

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

  return (
    <section aria-labelledby="orden-fotos" className="flex flex-col gap-3">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 id="orden-fotos" className="text-sm font-bold text-fg">
            Fotos{" "}
            <span className="font-normal text-mute tabular-nums">
              {fotos.length} / {maxFotos}
            </span>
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
                {/* Un anuncio siempre conserva al menos una foto. */}
                {fotos.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Quitar foto ${i + 1}`}
                    disabled={faltan > 0}
                    onClick={() => quitar(i)}
                    className="absolute right-1 bottom-1 flex h-11 w-11 items-center justify-center rounded-full bg-ink/80 text-fg active:bg-bad disabled:opacity-40"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              {fotos.length > 1 && (
                <div className="grid grid-cols-2 gap-1.5 p-1.5">
                  <button
                    type="button"
                    aria-label="Mover foto a la izquierda"
                    disabled={i === 0 || faltan > 0}
                    onClick={(e) => mover(e, i, i - 1)}
                    className={BOTON}
                  >
                    <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover foto a la derecha"
                    disabled={i === fotos.length - 1 || faltan > 0}
                    onClick={(e) => mover(e, i, i + 1)}
                    className={BOTON}
                  >
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  {i > 0 && (
                    <button
                      type="button"
                      aria-label={`Usar foto ${i + 1} como portada`}
                      disabled={faltan > 0}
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
      {(fotos.length < maxFotos || faltan > 0) && (
        <button
          type="button"
          disabled={faltan > 0}
          onClick={() => input.current?.click()}
          className={BOTON}
        >
          <Camera size={18} className="text-brand" aria-hidden="true" />
          {faltan > 0 ? `Subiendo ${faltan} ${faltan === 1 ? "foto" : "fotos"}…` : "Agregar fotos"}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          const archivos = Array.from(e.target.files ?? []);
          e.target.value = ""; // permite reintentar con los mismos archivos
          if (archivos.length > 0) void agregar(archivos);
        }}
      />
      {error && (
        <p role="alert" className="text-xs text-bad">
          {error}
        </p>
      )}
      <p role="status" className="sr-only">
        {anuncio}
      </p>
    </section>
  );
}
