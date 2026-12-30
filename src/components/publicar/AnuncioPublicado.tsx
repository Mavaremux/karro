"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Check, CheckCircle2, Copy, ImageDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { tarjetaEnlace, type Anuncio } from "@/lib/kit";
import { AVISOS_KIT, useKit } from "@/lib/useKit";
import { cn, FOCO } from "@/lib/utils";

const SECUNDARIO =
  "flex min-h-[44px] items-center justify-center rounded-xl px-3 text-sm font-bold text-fg hover:bg-card-2 active:bg-card-2";

/** Pantalla de éxito: el momento de compartir es este, no después de buscar el anuncio. */
export function AnuncioPublicado({ auto, foto }: { auto: Anuncio & { id: string }; foto: string | undefined }) {
  const { aviso, creando, compartir, copiar } = useKit(auto);
  const titulo = useRef<HTMLHeadingElement>(null);
  const tarjeta = tarjetaEnlace({ ...auto, estado: "activo" }, foto);
  const copiado = aviso === "copiado";

  // Reemplaza al formulario: sin esto, la persona queda a mitad de página y el foco se pierde.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    titulo.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-5 px-4 py-6">
      <div className="flex items-center gap-3">
        <CheckCircle2 size={28} className="shrink-0 text-good" aria-hidden="true" />
        <div>
          <h2 ref={titulo} tabIndex={-1} className="text-xl font-bold text-fg focus:outline-none">
            Tu anuncio está activo
          </h2>
          <p className="text-sm text-mute">Compártelo ahora para que lo vean tus contactos.</p>
        </div>
      </div>

      {tarjeta && (
        <figure>
          <Image
            src={tarjeta}
            alt={`Tarjeta del enlace: ${auto.marca} ${auto.modelo} ${auto.anio}`}
            width={1200}
            height={630}
            unoptimized
            priority
            className="h-auto w-full rounded-xl border border-line bg-card-2"
          />
          <figcaption className="mt-2 text-xs text-mute">Así se ve tu enlace en WhatsApp.</figcaption>
        </figure>
      )}

      <ol className="flex flex-col gap-3">
        <li className="flex flex-col gap-2">
          <Button size="lg" onClick={copiar} className={cn("w-full gap-2", FOCO)}>
            {copiado ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copiado ? "Enlace copiado" : "1. Copiar enlace"}
          </Button>
          <p className="text-sm text-mute">En tu estado, pega el enlace: la foto y el precio aparecen solos.</p>
        </li>
        <li>
          <Button
            variant="secondary"
            size="lg"
            disabled={creando !== null}
            onClick={() => compartir("historia")}
            className={cn("w-full gap-2", FOCO)}
          >
            <ImageDown size={20} aria-hidden="true" />
            {creando ? "Creando imagen…" : "2. Compartir imagen"}
          </Button>
        </li>
      </ol>
      <p role="status" className="min-h-5 text-sm text-fg">
        {aviso && AVISOS_KIT[aviso]}
      </p>

      <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
        <Link href={`/autos/${auto.id}`} className={cn(SECUNDARIO, FOCO)}>
          Ver mi anuncio
        </Link>
        <Link href="/mis-autos" className={cn(SECUNDARIO, FOCO)}>
          Mis autos
        </Link>
      </div>
    </div>
  );
}
