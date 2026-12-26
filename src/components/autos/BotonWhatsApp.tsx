"use client";

import { useEffect, useState } from "react";
import { MessageCircle, ShieldCheck } from "lucide-react";

export function BotonWhatsApp({ href }: { href: string }) {
  const [pulsado, setPulsado] = useState(false);
  const [abriendo, setAbriendo] = useState(false);

  useEffect(() => {
    if (!abriendo) return;
    const t = setTimeout(() => setAbriendo(false), 2500);
    return () => clearTimeout(t);
  }, [abriendo]);

  return (
    <>
      {/* La región existe desde el inicio para que los lectores de pantalla anuncien la nota. */}
      <div role="status">
        {pulsado && (
          <p className="mb-2 flex gap-2 text-xs text-mute">
            <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
            Revisa el auto y sus papeles en persona. No pagues ni transfieras por adelantado.
          </p>
        )}
      </div>
      {/* Enlace real: abre WhatsApp aunque el JavaScript aún no haya cargado. */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          setPulsado(true);
          setAbriendo(true);
        }}
        className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand text-base font-bold text-black transition active:scale-95 active:bg-brand-hover motion-reduce:transform-none"
      >
        <MessageCircle size={20} aria-hidden="true" />
        {abriendo ? "Abriendo WhatsApp…" : "Contactar por WhatsApp"}
      </a>
    </>
  );
}
