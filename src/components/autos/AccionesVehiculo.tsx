"use client";

import { useState, useTransition } from "react";
import { eliminarVehiculo, marcarVendido } from "@/app/mis-autos/actions";
import { Button } from "@/components/ui/Button";

export function AccionesVehiculo({ id, vendido }: { id: string; vendido: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function ejecutar(accion: (id: string) => Promise<string | null>) {
    setError(null);
    iniciar(async () => {
      try {
        setError(await accion(id));
      } catch {
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {confirmando ? (
        <>
          <p className="text-sm text-fg">¿Eliminar este auto? No se puede deshacer.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={pendiente} onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={pendiente} onClick={() => ejecutar(eliminarVehiculo)}>
              {pendiente ? "Eliminando…" : "Sí, eliminar"}
            </Button>
          </div>
        </>
      ) : (
        <div className="flex gap-2">
          {!vendido && (
            <Button className="flex-1" disabled={pendiente} onClick={() => ejecutar(marcarVendido)}>
              {pendiente ? "Guardando…" : "Marcar como vendido"}
            </Button>
          )}
          <Button
            variant="secondary"
            className="flex-1 text-bad"
            disabled={pendiente}
            onClick={() => setConfirmando(true)}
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
