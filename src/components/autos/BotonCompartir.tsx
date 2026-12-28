"use client";

import { useEffect, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { cn, FOCO } from "@/lib/utils";

export function BotonCompartir({ titulo, className }: { titulo: string; className?: string }) {
  const [aviso, setAviso] = useState<"copiado" | "fallo" | null>(null);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2500);
    return () => clearTimeout(t);
  }, [aviso]);

  async function compartir() {
    const url = `${window.location.origin}${window.location.pathname}`;

    // Solo táctil: en escritorio el panel del sistema estorba más que copiar.
    if (typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch (err) {
        // La persona cerró el panel: no hay que copiar nada a sus espaldas.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setAviso("copiado");
    } catch {
      setAviso("fallo");
    }
  }

  const texto =
    aviso === "copiado" ? "Enlace copiado" : aviso === "fallo" ? "No se pudo copiar" : "Compartir";

  return (
    <>
      <button
        type="button"
        onClick={compartir}
        className={cn(
          "flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-line bg-card px-3.5 text-sm font-bold text-fg transition-colors hover:bg-card-2 active:bg-card-2",
          FOCO,
          className
        )}
      >
        {aviso === "copiado" ? (
          <Check size={18} className="text-good" aria-hidden="true" />
        ) : (
          <Share2 size={18} aria-hidden="true" />
        )}
        {texto}
      </button>
      {/* Fuera del botón: dentro, le quitaría su nombre a los lectores de pantalla. */}
      <span role="status" className="sr-only">
        {aviso && texto}
      </span>
    </>
  );
}
