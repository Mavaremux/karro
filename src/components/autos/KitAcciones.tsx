"use client";

import { Button } from "@/components/ui/Button";
import type { Anuncio } from "@/lib/kit";
import { AVISOS_KIT, useKit } from "@/lib/useKit";
import { cn, FOCO } from "@/lib/utils";

/** Vista previa y botones para compartir. Igual en la ficha propia y al terminar de publicar. */
export function KitAcciones({ auto }: { auto: Anuncio & { id: string } }) {
  const { aviso, creando, vista, marco, compartir, copiar, reintentar } = useKit(auto);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      {/* El marco ya mide lo que la imagen: al llegar no mueve nada. */}
      <div
        ref={marco}
        aria-busy={vista.estado === "cargando"}
        className="mx-auto flex aspect-[9/16] w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-card sm:mx-0 sm:w-52"
      >
        {vista.estado === "lista" ? (
          // eslint-disable-next-line @next/next/no-img-element -- es un archivo en memoria: next/image no lo optimiza.
          <img
            src={vista.url}
            alt={`Historia: se vende ${auto.marca} ${auto.modelo} ${auto.anio}`}
            width={1080}
            height={1920}
            className="karro-entrar h-full w-full"
          />
        ) : vista.estado === "error" ? (
          <div className="flex flex-col items-center gap-1 p-3 text-center text-sm text-mute">
            No se pudo cargar la vista previa.
            <button
              type="button"
              onClick={reintentar}
              className={cn("min-h-[44px] rounded-lg px-3 font-bold text-fg underline underline-offset-4", FOCO)}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <span className="text-sm text-mute">Creando imagen…</span>
        )}
      </div>

      <div className="flex w-full min-w-0 flex-col gap-2 sm:max-w-xs">
        <Button size="lg" disabled={creando !== null} onClick={() => compartir("historia")} className={cn("w-full", FOCO)}>
          {creando === "historia" ? "Creando imagen…" : "Compartir historia"}
        </Button>
        <Button variant="secondary" onClick={copiar} className={cn("w-full", FOCO)}>
          {aviso === "copiado" ? "Enlace copiado" : "Copiar enlace"}
        </Button>
        <Button
          variant="ghost"
          disabled={creando !== null}
          onClick={() => compartir("post")}
          className={cn("w-full", FOCO)}
        >
          {creando === "post" ? "Creando imagen…" : "Imagen para post"}
        </Button>
        <p role="status" className="min-h-5 text-center text-sm text-mute">
          {aviso && AVISOS_KIT[aviso]}
        </p>
      </div>
    </div>
  );
}
