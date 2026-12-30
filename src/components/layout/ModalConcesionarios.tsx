"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { EstadoVerificacion } from "@/components/perfil/EstadoVerificacion";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import type { EstadoCuentaConcesionario } from "@/lib/concesionario-estado";
import { consultarEstadoConcesionario, type EstadoConcesionario } from "@/lib/concesionarios-actions";
import { CUOTA_DIARIA_CONCESIONARIO, MAX_FOTOS_CONCESIONARIO } from "@/lib/constants";
import { FormularioConcesionario } from "./FormularioConcesionario";

const BENEFICIOS = [
  `Hasta ${MAX_FOTOS_CONCESIONARIO} fotos por vehículo, el doble que una cuenta particular.`,
  `Hasta ${CUOTA_DIARIA_CONCESIONARIO} publicaciones cada 24 horas.`,
  "Insignia verde “Verificado por KARRO” en el catálogo y en tus fichas.",
  "Tasa de cierre histórica pública en cada ficha.",
];

/** Botón con su modal. El aspecto y el texto los pone quien lo usa. No usar dentro de un <form>. */
export function ModalConcesionarios({
  className,
  role,
  nombreAccesible,
  children,
}: {
  className: string;
  role?: "menuitem";
  /** Cuando el texto visible es más corto que el nombre completo. */
  nombreAccesible?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [cuenta, setCuenta] = useState<EstadoConcesionario | null>(null);
  const [vista, setVista] = useState<"resumen" | "formulario">("resumen");
  const [guardado, setGuardado] = useState(false);

  async function consultar() {
    setCuenta(null);
    try {
      setCuenta(await consultarEstadoConcesionario());
    } catch {
      setCuenta({ estado: "error" });
    }
  }

  function abrir() {
    setVista("resumen");
    setAbierto(true);
    void consultar();
  }

  function cerrar() {
    setAbierto(false);
    if (!guardado) return;
    // Al cerrar y no al guardar: refrescar antes podría desmontar este modal con el aviso a la vista.
    setGuardado(false);
    router.refresh();
  }

  function alGuardar() {
    setGuardado(true);
    setVista("resumen");
    void consultar();
  }

  const negocio = cuenta && "negocio" in cuenta ? cuenta.negocio : null;
  // A quien ya envió su solicitud no se le vuelve a vender la cuenta.
  const beneficios =
    vista === "resumen" && (!cuenta || ["sin_sesion", "sin_solicitud", "incompleta", "error"].includes(cuenta.estado));

  return (
    <>
      <button
        type="button"
        role={role}
        aria-label={nombreAccesible}
        aria-haspopup="dialog"
        onClick={abrir}
        className={className}
      >
        {children}
      </button>
      <Modal abierto={abierto} onCerrar={cerrar} titulo="KARRO para concesionarios">
        <h2 className="karro-focus-in mb-5 pr-10 text-xl font-bold">KARRO para concesionarios</h2>
        {beneficios && (
          <ul className="mb-5 flex flex-col gap-3">
            {BENEFICIOS.map((b) => (
              <li key={b} className="flex gap-3 text-sm">
                <Check size={18} className="shrink-0 text-brand" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        )}
        {vista === "formulario" ? (
          <FormularioConcesionario datos={negocio} onGuardado={alGuardar} />
        ) : (
          <Resumen
            cuenta={cuenta}
            guardado={guardado}
            onEditar={() => setVista("formulario")}
            onReintentar={consultar}
            onCerrar={cerrar}
          />
        )}
      </Modal>
    </>
  );
}

/** Lo que hace el botón en cada estado. Sin entrada, no hay nada que hacer. */
const ACCION: Partial<Record<EstadoCuentaConcesionario, { texto: string; principal: boolean }>> = {
  sin_solicitud: { texto: "Solicitar cuenta de concesionario", principal: true },
  sin_datos: { texto: "Enviar solicitud", principal: true },
  incompleta: { texto: "Completar solicitud", principal: true },
  rechazada: { texto: "Corregir y reenviar", principal: true },
  en_revision: { texto: "Editar datos enviados", principal: false },
  aprobada: { texto: "Editar datos del negocio", principal: false },
};

function Resumen({
  cuenta,
  guardado,
  onEditar,
  onReintentar,
  onCerrar,
}: {
  cuenta: EstadoConcesionario | null;
  guardado: boolean;
  onEditar: () => void;
  onReintentar: () => void;
  onCerrar: () => void;
}) {
  if (!cuenta) return <Skeleton className="h-12" />;

  if (cuenta.estado === "sin_sesion")
    return (
      <Link
        href="/login?modo=crear"
        className="flex min-h-[48px] items-center justify-center rounded-xl bg-brand font-bold text-black active:bg-brand-hover"
      >
        Crear cuenta para solicitarla
      </Link>
    );

  if (cuenta.estado === "error")
    return (
      <div role="alert" className="flex flex-col gap-3">
        <p className="rounded-xl border border-line bg-card-2 p-3.5 text-sm text-fg">No pudimos consultar tu cuenta.</p>
        <Button variant="secondary" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    );

  const accion = ACCION[cuenta.estado];
  return (
    <div className="karro-focus-in flex flex-col gap-4 [--dur:300ms]">
      {cuenta.estado === "sin_solicitud" ? (
        <p className="text-sm text-mute">KARRO revisa cada solicitud a mano antes de activar la cuenta.</p>
      ) : (
        <EstadoVerificacion estado={cuenta.estado} motivo={cuenta.negocio?.motivo_rechazo ?? null} />
      )}
      {guardado && (
        <Button size="lg" onClick={onCerrar}>
          Listo
        </Button>
      )}
      {accion && (
        <Button size="lg" variant={accion.principal && !guardado ? "primary" : "secondary"} onClick={onEditar}>
          {accion.texto}
        </Button>
      )}
    </div>
  );
}
