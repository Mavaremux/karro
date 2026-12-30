"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { vuelveARevision } from "@/lib/concesionario-estado";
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
import { cn, enfocarPrimerError, FOCO } from "@/lib/utils";
import { concesionarioSchema, declaracionSchema, erroresPorCampo, PASOS_CONCESIONARIO } from "@/lib/validators";
import type { DatosConcesionario, MiConcesionario } from "@/types/vehiculo";

type Campos = Record<keyof DatosConcesionario, string>;

const TITULOS = ["Tu negocio", "Ubicación", "Responsable", "RIF y enlace", "Revisa y envía"] as const;
const RESUMEN = TITULOS.length - 1;

const etiqueta = (opciones: readonly { value: string; label: string }[], valor: string) =>
  opciones.find((o) => o.value === valor)?.label ?? "";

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
  /** null: solicitud nueva, un paso a la vez. Con datos: corrección, todo junto. */
  datos: MiConcesionario | null;
  onGuardado: () => void;
}

export function FormularioConcesionario({ datos, onGuardado }: Props) {
  const [campos, setCampos] = useState(() => aCampos(datos));
  const [declaracion, setDeclaracion] = useState(false);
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
  // Una pendiente ya está enviada y una aprobada solo se edita: lo demás es enviar (o reenviar).
  const envia = datos === null || datos.verificacion === "rechazada" || datos.verificacion === "sin_solicitar";
  const pierdeAprobacion = datos !== null && vuelveARevision(datos, campos);
  const esquema = porPasos ? PASOS_CONCESIONARIO[paso] : concesionarioSchema.and(declaracionSchema);
  const validacion = esquema.safeParse({ ...campos, declaracion });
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
    if (porPasos && paso < RESUMEN) return irA(paso + 1);

    iniciar(async () => {
      try {
        const fallo = await guardarConcesionario({ ...campos, declaracion });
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
    </>,
    <>
      <Input
        {...campo("rif")}
        label="RIF *"
        placeholder="J-12345678-9"
        maxLength={14}
        autoCapitalize="characters"
        hint="Lo comprobamos a mano. No se publica."
      />
      <Input
        {...campo("enlace")}
        label="Instagram o web del negocio *"
        placeholder="@tucuenta"
        autoCapitalize="none"
        spellCheck={false}
        hint="Nos ayuda a confirmar que el negocio existe. No se publica."
      />
    </>,
  ];

  const resumen: [string, string][][] = [
    [
      ["Nombre comercial", campos.nombre_comercial],
      ["Ciudad", campos.ciudad],
      ["Experiencia", etiqueta(EXPERIENCIA, campos.experiencia)],
    ],
    [
      ["Modalidad", etiqueta(MODALIDADES, campos.modalidad)],
      campos.modalidad === "consignacion" ? ["Zona", campos.zona] : ["Dirección", campos.direccion],
    ],
    [
      ["Responsable", campos.responsable_nombre],
      ["Cargo", campos.responsable_cargo],
      ["WhatsApp", campos.whatsapp],
    ],
    [
      ["RIF", campos.rif.toUpperCase()],
      ["Instagram o web", campos.enlace],
    ],
  ];

  const casilla = (
    <div>
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-fg">
        <input
          type="checkbox"
          checked={declaracion}
          onChange={(e) => setDeclaracion(e.target.checked)}
          aria-invalid={errores.declaracion ? true : undefined}
          aria-describedby={errores.declaracion ? "concesionario-declaracion-error" : undefined}
          className={cn("h-5 w-5 shrink-0 accent-brand", FOCO)}
        />
        Declaro que los datos son ciertos
      </label>
      {errores.declaracion && (
        <span id="concesionario-declaracion-error" className="text-xs text-bad">
          {errores.declaracion}
        </span>
      )}
    </div>
  );

  const textoEnviar = envia
    ? datos?.verificacion === "rechazada"
      ? "Reenviar solicitud"
      : "Enviar solicitud"
    : pierdeAprobacion
      ? "Guardar y volver a revisión"
      : "Guardar cambios";

  function resumenVista() {
    return (
      <>
        {resumen.map((filas, i) => (
          <div key={TITULOS[i]} className="border-b border-line pb-2">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-fg">{TITULOS[i]}</h4>
              <button
                type="button"
                aria-label={`Cambiar ${TITULOS[i]}`}
                onClick={() => irA(i)}
                className={cn("min-h-[44px] rounded-lg px-2 text-sm font-bold text-brand", FOCO)}
              >
                Cambiar
              </button>
            </div>
            <dl className="flex flex-col gap-1">
              {filas.map(([nombre, valor]) => (
                <div key={nombre} className="flex justify-between gap-4 text-sm">
                  <dt className="shrink-0 text-mute">{nombre}</dt>
                  <dd className="min-w-0 text-right break-words text-fg">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {casilla}
        <p className="text-xs text-mute">
          KARRO revisa cada solicitud a mano. Hasta que se apruebe, tu cuenta funciona como particular.
        </p>
      </>
    );
  }

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
      {porPasos && (
        <div aria-hidden="true" className="flex gap-1.5">
          {TITULOS.map((t, i) => (
            <span key={t} className={cn("h-1 flex-1 rounded-full transition-colors", i <= paso ? "bg-brand" : "bg-line")} />
          ))}
        </div>
      )}
      {[...secciones, porPasos && resumenVista()].map((contenido, i) =>
        !contenido || (porPasos && i !== paso) ? null : (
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
      {!porPasos && casilla}
      {pierdeAprobacion && (
        <p role="alert" className="flex gap-2 rounded-xl border border-brand/40 bg-brand/10 p-3.5 text-sm text-fg">
          <TriangleAlert size={18} className="shrink-0 text-brand" aria-hidden="true" />
          <span>
            Cambiaste el nombre comercial o el RIF. Al guardar, tu cuenta vuelve a revisión y pasa a particular hasta
            que la aprobemos de nuevo.
          </span>
        </p>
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
          {pendiente ? "Enviando…" : porPasos && paso < RESUMEN ? "Continuar" : textoEnviar}
        </Button>
      </div>
    </form>
  );
}
