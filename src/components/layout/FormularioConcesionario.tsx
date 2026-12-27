"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { solicitarCuentaConcesionario } from "@/lib/concesionarios-actions";
import { CIUDADES, MAX_NOMBRE_COMERCIAL, MAX_NOTA_SOLICITUD } from "@/lib/constants";
import { enfocarPrimerError } from "@/lib/utils";
import { erroresPorCampo, solicitudConcesionarioSchema } from "@/lib/validators";

const VACIO = { nombre_comercial: "", ciudad: "", whatsapp: "", rif: "", nota: "" };

export function FormularioConcesionario({ onEnviada }: { onEnviada: () => void }) {
  const [campos, setCampos] = useState(VACIO);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  const { success: valido, error: invalido } = solicitudConcesionarioSchema.safeParse(campos);
  const errores = intentado ? erroresPorCampo(invalido) : {};

  const campo = (clave: keyof typeof VACIO) => ({
    id: `solicitud-${clave}`,
    value: campos[clave],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setCampos((previo) => ({ ...previo, [clave]: e.target.value })),
  });

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pendiente) return;
    setError(null);
    if (!valido) {
      setIntentado(true);
      enfocarPrimerError(e.currentTarget);
      return;
    }
    iniciar(async () => {
      try {
        const fallo = await solicitarCuentaConcesionario(campos);
        if (fallo) setError(fallo);
        else onEnviada();
      } catch {
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
      <Input
        {...campo("nombre_comercial")}
        label="Nombre comercial *"
        autoComplete="organization"
        maxLength={MAX_NOMBRE_COMERCIAL}
        error={errores.nombre_comercial}
      />
      <Select {...campo("ciudad")} label="Ciudad *" options={CIUDADES} error={errores.ciudad} />
      <Input
        {...campo("whatsapp")}
        label="WhatsApp *"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0424 1234567"
        error={errores.whatsapp}
      />
      <Input {...campo("rif")} label="RIF (opcional)" placeholder="J-12345678-9" maxLength={14} error={errores.rif} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="solicitud-nota" className="text-xs font-semibold tracking-wider text-mute uppercase">
          Nota (opcional)
        </label>
        <textarea
          {...campo("nota")}
          rows={2}
          maxLength={MAX_NOTA_SOLICITUD}
          className="w-full resize-none rounded-xl border border-line bg-card-2 p-3.5 text-base text-fg focus:border-brand focus:outline-none sm:text-sm"
        />
      </div>
      {error && (
        <p role="alert" className="rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pendiente}>
        {pendiente ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </form>
  );
}
