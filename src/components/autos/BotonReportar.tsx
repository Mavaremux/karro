"use client";

import { useRef, useState, useTransition } from "react";
import { Flag } from "lucide-react";
import { reportarVehiculo } from "@/app/autos/[id]/actions";
import { Button } from "@/components/ui/Button";
import { MAX_DETALLE_REPORTE, MOTIVOS_REPORTE } from "@/lib/constants";

export function BotonReportar({ id }: { id: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [motivo, setMotivo] = useState("");
  const [detalle, setDetalle] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (pendiente) return;
    setError(null);
    iniciar(async () => {
      try {
        const fallo = await reportarVehiculo(id, { motivo, detalle });
        setError(fallo);
        if (!fallo) setEnviado(true);
      } catch {
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={enviado}
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-[44px] items-center gap-2 self-start text-sm text-mute hover:text-fg"
      >
        <Flag size={16} aria-hidden="true" />
        {enviado ? "Anuncio reportado" : "Reportar anuncio"}
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="reportar-titulo"
        // Un toque en el fondo (el propio dialog) lo cierra.
        onClick={(e) => e.target === e.currentTarget && dialogo.current?.close()}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-card text-fg backdrop:bg-ink/80"
      >
        {enviado ? (
          <div role="status" className="flex flex-col gap-3 p-4">
            <h2 id="reportar-titulo" className="text-lg font-bold">
              Reporte enviado
            </h2>
            <p className="text-sm text-mute">Gracias por avisar. El vendedor no verá tu reporte.</p>
            <Button onClick={() => dialogo.current?.close()}>Cerrar</Button>
          </div>
        ) : (
          <form onSubmit={enviar} className="flex flex-col gap-4 p-4">
            <h2 id="reportar-titulo" className="text-lg font-bold">
              Reportar anuncio
            </h2>
            <fieldset className="flex flex-col">
              <legend className="mb-1 text-sm text-mute">¿Qué pasa con este anuncio?</legend>
              {MOTIVOS_REPORTE.map((m) => (
                <label key={m.value} className="flex min-h-[44px] items-center gap-3 text-base">
                  <input
                    type="radio"
                    name="motivo"
                    required
                    value={m.value}
                    checked={motivo === m.value}
                    onChange={() => setMotivo(m.value)}
                    className="h-5 w-5 accent-brand"
                  />
                  {m.label}
                </label>
              ))}
            </fieldset>
            <label className="flex flex-col gap-1.5 text-sm text-mute">
              Detalle (opcional)
              <textarea
                rows={3}
                maxLength={MAX_DETALLE_REPORTE}
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                className="w-full resize-none rounded-xl border border-line bg-card-2 p-3 text-base text-fg focus:border-brand focus:outline-none"
              />
              <span className="self-end text-xs tabular-nums">
                {detalle.length}/{MAX_DETALLE_REPORTE}
              </span>
            </label>
            {error && (
              <p role="alert" className="text-sm text-bad">
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" onClick={() => dialogo.current?.close()}>
                Cancelar
              </Button>
              <Button type="submit" disabled={pendiente || !motivo}>
                {pendiente ? "Enviando…" : "Enviar reporte"}
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
