"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const BENEFICIOS = [
  "Límite ampliado para publicar más de 5 vehículos por día.",
  "Descripciones extendidas y fichas comerciales completas.",
  "Perfil verificado con nombre comercial, banner, logo e insignia.",
];

/** Botón con su modal. El aspecto y el texto los pone quien lo usa. */
export function ModalConcesionarios({
  className,
  role,
  children,
}: {
  className: string;
  role?: "menuitem";
  children: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <>
      <button type="button" role={role} aria-haspopup="dialog" onClick={() => setAbierto(true)} className={className}>
        {children}
      </button>
      <Modal abierto={abierto} onCerrar={cerrar} titulo="KARRO para concesionarios">
        <h2 className="karro-focus-in pr-10 text-xl font-bold">KARRO para concesionarios — Próximamente</h2>
        <p className="mt-2 text-sm text-mute">Esto es lo que estamos preparando:</p>
        <ul className="my-5 flex flex-col gap-3">
          {BENEFICIOS.map((b) => (
            <li key={b} className="flex gap-3 text-sm">
              <Check size={18} className="shrink-0 text-brand" aria-hidden="true" />
              {b}
            </li>
          ))}
        </ul>
        <Button className="w-full" size="lg" onClick={cerrar}>
          Entendido
        </Button>
      </Modal>
    </>
  );
}
