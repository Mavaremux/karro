"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { ProgresoVerificado } from "@/components/perfil/ProgresoVerificado";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { consultarEstadoConcesionario, type EstadoConcesionario } from "@/lib/concesionarios-actions";
import {
  CUOTA_DIARIA_CONCESIONARIO,
  MAX_FOTOS_CONCESIONARIO,
  MIN_VENTAS_CONCESIONARIO_VERIFICADO,
} from "@/lib/constants";
import { FormularioConcesionario } from "./FormularioConcesionario";

const BENEFICIOS = [
  `Hasta ${MAX_FOTOS_CONCESIONARIO} fotos por vehículo, el doble que una cuenta particular.`,
  `Hasta ${CUOTA_DIARIA_CONCESIONARIO} publicaciones cada 24 horas.`,
  "Insignia Concesionario en el catálogo y en tus fichas.",
  `Concesionario verificado automático al superar ${MIN_VENTAS_CONCESIONARIO_VERIFICADO - 1} ventas.`,
  "Tasa de cierre histórica pública en cada ficha.",
];

const AVISO = "rounded-xl border border-line bg-card-2 p-3.5 text-sm text-fg";

/** Botón con su modal. El aspecto y el texto los pone quien lo usa. No usar dentro de un <form>. */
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
  const [cuenta, setCuenta] = useState<EstadoConcesionario | null>(null);

  async function consultar() {
    setCuenta(null);
    try {
      setCuenta(await consultarEstadoConcesionario());
    } catch {
      setCuenta({ estado: "error" });
    }
  }

  function abrir() {
    setAbierto(true);
    void consultar();
  }

  return (
    <>
      <button type="button" role={role} aria-haspopup="dialog" onClick={abrir} className={className}>
        {children}
      </button>
      <Modal abierto={abierto} onCerrar={() => setAbierto(false)} titulo="KARRO para concesionarios">
        <h2 className="karro-focus-in pr-10 text-xl font-bold">KARRO para concesionarios</h2>
        <ul className="my-5 flex flex-col gap-3">
          {BENEFICIOS.map((b) => (
            <li key={b} className="flex gap-3 text-sm">
              <Check size={18} className="shrink-0 text-brand" aria-hidden="true" />
              {b}
            </li>
          ))}
        </ul>
        <Cuenta
          cuenta={cuenta}
          onEnviada={() => setCuenta({ estado: "en_revision" })}
          onReintentar={consultar}
        />
      </Modal>
    </>
  );
}

function Cuenta({
  cuenta,
  onEnviada,
  onReintentar,
}: {
  cuenta: EstadoConcesionario | null;
  onEnviada: () => void;
  onReintentar: () => void;
}) {
  switch (cuenta?.estado) {
    case undefined:
      return <Skeleton className="h-12" />;
    case "sin_sesion":
      return (
        <Link
          href="/login?modo=crear"
          className="flex min-h-[48px] items-center justify-center rounded-xl bg-brand font-bold text-black active:bg-brand-hover"
        >
          Crear cuenta para solicitarla
        </Link>
      );
    case "puede_solicitar":
      return <FormularioConcesionario onEnviada={onEnviada} />;
    case "en_revision":
      return (
        <div role="status" className={AVISO}>
          <p className="font-bold">Solicitud en revisión</p>
          <p className="mt-1 text-mute">Revisamos cada solicitud a mano. Mientras tanto, tu cuenta sigue igual.</p>
        </div>
      );
    case "concesionario":
      return (
        <div className={AVISO}>
          <p className="font-bold">Tu cuenta ya es de concesionario</p>
          {cuenta.vendidos !== null && <ProgresoVerificado vendidos={cuenta.vendidos} />}
        </div>
      );
    case "error":
      return (
        <div role="alert" className="flex flex-col gap-3">
          <p className={AVISO}>No pudimos consultar tu cuenta.</p>
          <Button variant="secondary" onClick={onReintentar}>
            Reintentar
          </Button>
        </div>
      );
  }
}
