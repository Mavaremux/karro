"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { KitAcciones } from "@/components/autos/KitAcciones";
import type { Anuncio } from "@/lib/kit";
import { cn, FOCO } from "@/lib/utils";

const SECUNDARIO =
  "flex min-h-[44px] items-center justify-center rounded-xl px-3 text-sm font-bold text-fg hover:bg-card-2 active:bg-card-2";

/** Pantalla de éxito: el momento de compartir es este, no después de buscar el anuncio. */
export function AnuncioPublicado({ auto }: { auto: Anuncio & { id: string } }) {
  const titulo = useRef<HTMLHeadingElement>(null);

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
          <p className="text-sm text-mute">KARRO no te cobra comisión.</p>
        </div>
      </div>

      <KitAcciones auto={auto} />

      <p className="text-sm text-mute">En tu estado, pega el enlace: la foto y el precio aparecen solos.</p>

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
