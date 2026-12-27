"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { EstadoVerificacion } from "@/components/perfil/EstadoVerificacion";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { consultarEstadoConcesionario, type EstadoConcesionario } from "@/lib/concesionarios-actions";
import { CUOTA_DIARIA_CONCESIONARIO, MAX_FOTOS_CONCESIONARIO } from "@/lib/constants";
import { FormularioConcesionario } from "./FormularioConcesionario";

const BENEFICIOS = [
  `Hasta ${MAX_FOTOS_CONCESIONARIO} fotos por vehículo, el doble que una cuenta particular.`,
  `Hasta ${CUOTA_DIARIA_CONCESIONARIO} publicaciones cada 24 horas.`,
  "Insignia Concesionario en el catálogo y en tus fichas.",
  "Insignia verde de verificado cuando revisamos tu negocio y tu RIF.",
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

  const negocio = cuenta?.estado === "concesionario" ? cuenta.negocio : null;
  const beneficios =
    vista === "resumen" && !guardado && cuenta?.estado !== "concesionario" && cuenta?.estado !== "desactivada";

  return (
    <>
      <button type="button" role={role} aria-haspopup="dialog" onClick={abrir} className={className}>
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
  switch (cuenta?.estado) {
    case undefined:
      return <Skeleton className="h-12" />;
    case "sin_sesion":
      return (
        <Link
          href="/login?modo=crear"
          className="flex min-h-[48px] items-center justify-center rounded-xl bg-brand font-bold text-black active:bg-brand-hover"
        >
          Crear cuenta para activarla
        </Link>
      );
    case "particular":
      return (
        <Button size="lg" className="w-full" onClick={onEditar}>
          Activar cuenta de concesionario
        </Button>
      );
    case "desactivada":
      return <p className={AVISO}>KARRO desactivó la cuenta de concesionario de este perfil.</p>;
    case "concesionario":
      return (
        <div className="karro-focus-in flex flex-col gap-4 [--dur:300ms]">
          <p className="text-sm font-bold text-fg">
            {guardado ? "Listo: datos guardados y cuenta de concesionario activa." : "Tu cuenta de concesionario está activa."}
          </p>
          <EstadoVerificacion negocio={cuenta.negocio} />
          {guardado && (
            <Button size="lg" onClick={onCerrar}>
              Listo
            </Button>
          )}
          <Button variant={guardado || cuenta.negocio ? "secondary" : "primary"} size="lg" onClick={onEditar}>
            {cuenta.negocio ? "Editar datos del negocio" : "Completar datos del negocio"}
          </Button>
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
