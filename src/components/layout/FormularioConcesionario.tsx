"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { guardarConcesionario } from "@/lib/concesionarios-actions";
import {
  CIUDADES,
  EXPERIENCIA,
  MAX_CARGO,
  MAX_DIRECCION,
  MAX_NOMBRE_COMERCIAL,
  MAX_RESPONSABLE,
  MAX_ZONA,
  MODALIDADES,
} from "@/lib/constants";
import { cn, enfocarPrimerError } from "@/lib/utils";
import { concesionarioSchema, erroresPorCampo, PASOS_CONCESIONARIO } from "@/lib/validators";
import type { DatosConcesionario } from "@/types/vehiculo";

type Campos = Record<keyof DatosConcesionario, string>;

const TITULOS = ["Tu negocio", "Cómo trabajas", "Responsable"] as const;
const ULTIMO = TITULOS.length - 1;

function aCampos(datos: DatosConcesionario | null): Campos {
  return {
    nombre_comercial: datos?.nombre_comercial ?? "",
    ciudad: datos?.ciudad ?? "",
    experiencia: datos?.experiencia ?? "",
    enlace: datos?.enlace ?? "",
    modalidad: datos?.modalidad ?? "",
    direccion: datos?.direccion ?? "",
    mapa_url: datos?.mapa_url ?? "",
    zona: datos?.zona ?? "",
    responsable_nombre: datos?.responsable_nombre ?? "",
    responsable_cargo: datos?.responsable_cargo ?? "",
    whatsapp: datos?.whatsapp ?? "",
    rif: datos?.rif ?? "",
  };
}

interface Props {
  /** null: alta, un paso a la vez. Con datos: edición, todo junto. */
  datos: DatosConcesionario | null;
  onGuardado: () => void;
}

export function FormularioConcesionario({ datos, onGuardado }: Props) {
  const [campos, setCampos] = useState(() => aCampos(datos));
  const [paso, setPaso] = useState(0);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();
  const titulo = useRef<HTMLHeadingElement>(null);
  const pasoAnterior = useRef(paso);

  // Al cambiar de paso, el lector de pantalla y el scroll van a su título.
  useEffect(() => {
    if (pasoAnterior.current === paso) return;
    pasoAnterior.current = paso;
    titulo.current?.focus();
  }, [paso]);

  const porPasos = datos === null;
  const validacion = (porPasos ? PASOS_CONCESIONARIO[paso] : concesionarioSchema).safeParse(campos);
  const errores = intentado ? erroresPorCampo(validacion.error) : {};

  const campo = (clave: keyof Campos) => ({
    id: `concesionario-${clave}`,
    value: campos[clave],
    error: errores[clave],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setCampos((previo) => ({ ...previo, [clave]: e.target.value })),
  });

  function irA(destino: number) {
    setError(null);
    setIntentado(false);
    setPaso(destino);
  }

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pendiente) return;
    setError(null);
    if (!validacion.success) {
      setIntentado(true);
      enfocarPrimerError(e.currentTarget);
      return;
    }
    if (porPasos && paso < ULTIMO) return irA(paso + 1);

    iniciar(async () => {
      try {
        const fallo = await guardarConcesionario(campos);
        if (fallo) setError(fallo);
        else onGuardado();
      } catch {
        setError("Sin conexión. Tus datos siguen aquí: reintenta.");
      }
    });
  }

  const secciones = [
    <>
      <Input
        {...campo("nombre_comercial")}
        label="Nombre comercial *"
        autoComplete="organization"
        maxLength={MAX_NOMBRE_COMERCIAL}
      />
      <Select {...campo("ciudad")} label="Ciudad *" options={CIUDADES} />
      <Select {...campo("experiencia")} label="Experiencia vendiendo autos *" options={EXPERIENCIA} />
      <Input
        {...campo("enlace")}
        label="Instagram o web (opcional)"
        placeholder="@tucuenta"
        autoCapitalize="none"
        spellCheck={false}
        hint="No se publica. Nos ayuda a verificar tu negocio."
      />
    </>,
    <>
      <Select {...campo("modalidad")} label="Modalidad *" options={MODALIDADES} />
      {campos.modalidad === "consignacion" && (
        <div className="karro-focus-in [--dur:300ms]">
          <Input
            {...campo("zona")}
            label="Zona donde atiendes *"
            placeholder="Ej. Este de Caracas"
            maxLength={MAX_ZONA}
            hint="Se publica. No escribas la dirección de tu casa."
          />
        </div>
      )}
      {(campos.modalidad === "local" || campos.modalidad === "ambos") && (
        <div className="karro-focus-in flex flex-col gap-4 [--dur:300ms]">
          <Input
            {...campo("direccion")}
            label="Dirección del local *"
            autoComplete="street-address"
            maxLength={MAX_DIRECCION}
            hint="Se publica en tus fichas."
          />
          <Input
            {...campo("mapa_url")}
            label="Enlace de Google Maps (opcional)"
            type="url"
            inputMode="url"
            placeholder="https://maps.app.goo.gl/…"
            hint="En Google Maps, busca tu local y toca Compartir."
          />
        </div>
      )}
    </>,
    <>
      <Input
        {...campo("responsable_nombre")}
        label="Nombre y apellido *"
        autoComplete="name"
        maxLength={MAX_RESPONSABLE}
      />
      <Input
        {...campo("responsable_cargo")}
        label="Cargo *"
        placeholder="Ej. Dueño, gerente"
        autoComplete="organization-title"
        maxLength={MAX_CARGO}
      />
      <Input
        {...campo("whatsapp")}
        label="WhatsApp *"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0424 1234567"
        hint="Solo para que KARRO te contacte."
      />
      <Input
        {...campo("rif")}
        label="RIF (opcional)"
        placeholder="J-12345678-9"
        maxLength={14}
        autoCapitalize="characters"
        hint="Solo para obtener la insignia verde. No se publica."
      />
    </>,
  ];

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
      {porPasos && (
        <div aria-hidden="true" className="flex gap-1.5">
          {TITULOS.map((t, i) => (
            <span key={t} className={cn("h-1 flex-1 rounded-full transition-colors", i <= paso ? "bg-brand" : "bg-line")} />
          ))}
        </div>
      )}
      {secciones.map((contenido, i) =>
        porPasos && i !== paso ? null : (
          <section
            key={TITULOS[i]}
            aria-labelledby={`concesionario-seccion-${i}`}
            className={cn("flex flex-col gap-4", porPasos && "karro-focus-in [--dur:300ms]")}
          >
            <h3
              ref={porPasos ? titulo : undefined}
              id={`concesionario-seccion-${i}`}
              tabIndex={-1}
              className="font-bold text-fg focus:outline-none"
            >
              {TITULOS[i]}
              {porPasos && (
                <span className="font-normal text-mute">
                  {" "}
                  · Paso {i + 1} de {TITULOS.length}
                </span>
              )}
            </h3>
            {contenido}
          </section>
        )
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        {porPasos && paso > 0 && (
          <Button variant="secondary" size="lg" type="button" disabled={pendiente} onClick={() => irA(paso - 1)}>
            Atrás
          </Button>
        )}
        <Button type="submit" size="lg" disabled={pendiente} className="flex-1">
          {pendiente ? "Guardando…" : !porPasos ? "Guardar datos" : paso < ULTIMO ? "Continuar" : "Activar mi cuenta"}
        </Button>
      </div>
    </form>
  );
}
