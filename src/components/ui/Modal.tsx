"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * <dialog> nativo: el navegador aporta Escape, foco atrapado y fondo inerte.
 * El scroll del body se bloquea en globals.css. En móvil sube desde abajo.
 */
export function Modal({
  abierto,
  onCerrar,
  titulo,
  children,
}: {
  abierto: boolean;
  onCerrar: () => void;
  /** Nombre accesible; el encabezado visible va en children. */
  titulo: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onClose={onCerrar}
      // El contenido llena el dialog: un clic directo en él es en el fondo.
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
      className="modal m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-y-auto rounded-t-2xl border border-white/10 bg-card text-left text-base font-normal whitespace-normal text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-md sm:rounded-2xl"
    >
      {abierto && (
        <div className="relative p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
          {children}
          {/* Al final del DOM para que el foco inicial caiga en la acción principal. */}
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onCerrar}
            className="absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full text-mute hover:text-fg"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </dialog>
  );
}
