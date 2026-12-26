"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { eliminarVehiculo, marcarVendido } from "@/app/mis-autos/actions";
import { Button } from "@/components/ui/Button";

export function AccionesVehiculo({ id, vendido }: { id: string; vendido: boolean }) {
  const [confirmando, setConfirmando] = useState<"vendido" | "eliminar" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function ejecutar(accion: (id: string) => Promise<string | null>) {
    setError(null);
    iniciar(async () => {
      try {
        const fallo = await accion(id);
        setError(fallo);
        if (!fallo) setConfirmando(null);
      } catch (err) {
        unstable_rethrow(err); // deja pasar el redirect a /login si venció la sesión
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {confirmando ? (
        <>
          <p className="text-sm text-fg">
            {confirmando === "eliminar"
              ? "¿Eliminar este auto? No se puede deshacer."
              : "¿Marcar como vendido? Saldrá de Explorar y no se puede reactivar."}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={pendiente} onClick={() => setConfirmando(null)}>
              Cancelar
            </Button>
            {confirmando === "eliminar" ? (
              <Button variant="danger" disabled={pendiente} onClick={() => ejecutar(eliminarVehiculo)}>
                {pendiente ? "Eliminando…" : "Sí, eliminar"}
              </Button>
            ) : (
              <Button disabled={pendiente} onClick={() => ejecutar(marcarVendido)}>
                {pendiente ? "Guardando…" : "Sí, vendido"}
              </Button>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {!vendido && (
            <Button className="col-span-2" disabled={pendiente} onClick={() => setConfirmando("vendido")}>
              Marcar como vendido
            </Button>
          )}
          {!vendido && (
            <Link
              href={`/mis-autos/${id}/editar`}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2"
            >
              Editar
            </Link>
          )}
          <Button
            variant="secondary"
            className={vendido ? "col-span-2 text-bad" : "text-bad"}
            disabled={pendiente}
            onClick={() => setConfirmando("eliminar")}
          >
            Eliminar
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
