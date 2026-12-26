"use client";

import { useState } from "react";
import { MessageCircle, MessagesSquare, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface BotonComprarProps {
  /** "Jeep Grand Cherokee 2008 · $9,000" */
  resumen: string;
  /** null si el vendedor guardó un número inválido. */
  whatsapp: string | null;
}

/** Abre las vías de contacto. No exige sesión: el comprador nunca se bloquea. */
export function BotonComprar({ resumen, whatsapp }: BotonComprarProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <Button
        size="lg"
        aria-haspopup="dialog"
        onClick={() => setAbierto(true)}
        className="w-full transition active:scale-[0.98] motion-reduce:transform-none"
      >
        Comprar
      </Button>
      <Modal abierto={abierto} onCerrar={() => setAbierto(false)} titulo="Contactar al vendedor">
        <h2 className="pr-10 text-xl font-bold">Contactar al vendedor</h2>
        <p className="mt-1 text-sm break-words text-mute">{resumen}</p>
        <div className="my-5 flex flex-col gap-3">
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand font-bold text-black transition active:scale-[0.98] active:bg-brand-hover motion-reduce:transform-none"
            >
              <MessageCircle size={20} aria-hidden="true" />
              Contactar por WhatsApp
            </a>
          ) : (
            <p className="rounded-xl border border-line p-3.5 text-sm">
              Este vendedor no dejó un número de WhatsApp válido.
            </p>
          )}
          <p className="flex min-h-[48px] items-center gap-3 rounded-xl border border-dashed border-line px-4 text-sm text-mute">
            <MessagesSquare size={18} className="shrink-0" aria-hidden="true" />
            Chat dentro de KARRO — Próximamente
          </p>
        </div>
        <p className="flex gap-2 text-xs text-mute">
          <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
          KARRO no procesa pagos ni retiene dinero. Revisa el vehículo y su documentación en persona antes
          de transferir o entregar efectivo.
        </p>
      </Modal>
    </>
  );
}
