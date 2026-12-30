"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Car, MessageCircle, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CIUDADES, DISPONIBILIDAD, FORMAS_PAGO, MAX_COMPRADOR } from "@/lib/constants";
import { redactarMensaje } from "@/lib/contacto";
import { cn, enfocarPrimerError, FOCO, formatearPrecio, urlWhatsApp } from "@/lib/utils";
import { compraSchema, erroresPorCampo } from "@/lib/validators";
import type { PurchaseIntentPayload } from "@/types/vehiculo";

const VACIO: PurchaseIntentPayload = { nombre: "", pagos: [], ciudad: "", disponibilidad: null };

const OPCIONES_CIUDAD = [
  { value: "", label: "Sin indicar" },
  // "Otra" no le dice nada al vendedor.
  ...CIUDADES.filter((c) => c !== "Otra").map((c) => ({ value: c, label: c })),
];

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  vehiculo: { nombre: string; precio_usd: number };
  foto: string | null;
  /** null si el vendedor guardó un número inválido. */
  whatsapp: string | null;
}

/**
 * Paso previo a WhatsApp, a pantalla completa. <dialog> nativo: el navegador aporta Escape, foco atrapado y
 * fondo inerte. Las respuestas solo redactan el mensaje y viven en este estado: KARRO no las guarda.
 */
export function VehicleContactView({ abierto, onCerrar, vehiculo, foto, whatsapp }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  /** Hay una entrada del historial puesta por esta vista: "atrás" la cierra en vez de salir de la ficha. */
  const enHistorial = useRef(false);
  const [datos, setDatos] = useState(VACIO);
  const [paso, setPaso] = useState<"datos" | "listo">("datos");
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (!abierto) {
      if (dialogo.open) dialogo.close();
      return;
    }
    if (!dialogo.open) dialogo.showModal();
    // Al título y no al campo: en el teléfono no salta el teclado.
    titulo.current?.focus();

    if (!enHistorial.current) {
      const { state } = window.history;
      // Conserva el estado de Next en las dos entradas. Sin ?accion=, volver no repite la acción.
      window.history.replaceState(state, "", window.location.pathname);
      window.history.pushState(state, "", window.location.pathname);
      enHistorial.current = true;
    }
    function alVolver() {
      if (!enHistorial.current) return;
      enHistorial.current = false;
      onCerrar();
    }
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, [abierto, onCerrar]);

  function cerrar() {
    if (enHistorial.current) {
      enHistorial.current = false;
      window.history.back();
    }
    onCerrar();
  }

  function irA(destino: typeof paso) {
    setPaso(destino);
    requestAnimationFrame(() => {
      ref.current?.scrollTo(0, 0);
      titulo.current?.focus();
    });
  }

  const compra = compraSchema.safeParse(datos);
  const errores = intentado ? erroresPorCampo(compra.error) : {};
  const mensaje = compra.success ? redactarMensaje(vehiculo.nombre, compra.data) : "";
  const listo = paso === "listo" && whatsapp !== null && compra.success;

  function continuar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (compra.success) return irA("listo");
    setIntentado(true);
    enfocarPrimerError(e.currentTarget);
  }

  const auto = (
    <div className="flex items-center gap-4 lg:flex-col lg:items-stretch">
      <div className="relative flex aspect-[4/3] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card-2 lg:w-full lg:rounded-xl">
        {foto ? (
          <Image src={foto} alt="" fill unoptimized className="object-cover" />
        ) : (
          <Car size={24} className="text-mute" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm break-words text-fg lg:text-base">{vehiculo.nombre}</p>
        <p className="text-2xl font-bold tracking-tight text-fg tabular-nums">{formatearPrecio(vehiculo.precio_usd)}</p>
      </div>
    </div>
  );

  const seguridad = (
    <p className="flex gap-2 text-xs text-mute">
      <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
      KARRO no procesa pagos ni retiene dinero. Revisa el vehículo y su documentación en persona antes de transferir o
      entregar efectivo.
    </p>
  );

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Contactar al vendedor"
      // También con Escape, o con "atrás" en Android, que cierra el diálogo antes de tocar el historial.
      onClose={() => abierto && cerrar()}
      className="modal m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink text-left text-base font-normal whitespace-normal text-fg"
    >
      {abierto && (
        <div className="flex min-h-full flex-col">
          <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-line bg-ink pr-2 pl-4 sm:px-6">
            <p className="text-sm font-bold">
              Contactar al vendedor
              {whatsapp && <span className="font-normal text-mute"> · Paso {listo ? 2 : 1} de 2</span>}
            </p>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={cerrar}
              className={cn("flex h-11 w-11 items-center justify-center rounded-full text-mute hover:text-fg", FOCO)}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {!whatsapp ? (
            <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-6 sm:px-6">
              {auto}
              <h2 ref={titulo} tabIndex={-1} className="text-xl font-bold focus:outline-none">
                Este vendedor no dejó un número de WhatsApp válido.
              </h2>
              <Button variant="secondary" size="lg" className={FOCO} onClick={cerrar}>
                Volver al anuncio
              </Button>
              {seguridad}
            </div>
          ) : listo ? (
            <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-6 px-4 py-8 sm:px-6">
              <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="contacto-check h-24 w-24 text-good">
                <circle cx="48" cy="48" r="44" pathLength={1} stroke="currentColor" strokeWidth="5" transform="rotate(-90 48 48)" />
                <path d="M29 50l13 13 26-28" pathLength={1} stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="text-center">
                <h2 ref={titulo} tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none">
                  Tu mensaje está listo
                </h2>
                <p className="mt-2 text-sm text-mute">Falta enviarlo: se abre en WhatsApp y lo mandas tú.</p>
              </div>
              <figure className="w-full">
                <figcaption className="mb-2 text-sm font-bold">Así lo verá el vendedor</figcaption>
                <p className="rounded-xl rounded-tr-none border border-line bg-card p-4 text-sm break-words whitespace-pre-line">
                  {mensaje}
                </p>
              </figure>
              <div className="flex w-full flex-col gap-3">
                <a
                  href={urlWhatsApp(whatsapp, mensaje)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand font-bold text-black transition-colors hover:bg-brand-hover active:bg-brand-hover",
                    FOCO
                  )}
                >
                  <MessageCircle size={20} aria-hidden="true" />
                  Enviar por WhatsApp
                </a>
                <Button variant="secondary" size="lg" className={FOCO} onClick={() => irA("datos")}>
                  Cambiar mis datos
                </Button>
              </div>
              {seguridad}
            </div>
          ) : (
            <div className="mx-auto grid w-full max-w-5xl flex-1 content-start gap-6 px-4 pt-5 sm:px-6 lg:grid-cols-[1fr_20rem] lg:gap-12 lg:pt-10">
              <aside aria-label="Auto elegido" className="border-b border-line pb-5 lg:order-last lg:border-0 lg:pb-0">
                {auto}
              </aside>
              <form noValidate onSubmit={continuar} className="flex flex-col gap-6">
                <div>
                  <h2 ref={titulo} tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none">
                    Preséntate al vendedor
                  </h2>
                  <p className="mt-1 text-sm text-mute">
                    Con esto escribimos tu mensaje. KARRO no guarda estos datos.
                  </p>
                </div>
                <Input
                  id="nombre-comprador"
                  label="Tu nombre *"
                  autoComplete="name"
                  required
                  maxLength={MAX_COMPRADOR}
                  value={datos.nombre}
                  error={errores.nombre}
                  onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                />
                <fieldset>
                  <legend className="mb-2 text-sm font-bold">¿Cómo pagarías?</legend>
                  <div className="flex flex-wrap gap-2">
                    {FORMAS_PAGO.map(({ value, label }) => {
                      const elegida = datos.pagos.includes(value);
                      const pagos = elegida ? datos.pagos.filter((p) => p !== value) : [...datos.pagos, value];
                      return (
                        <Chip
                          key={value}
                          selected={elegida}
                          aria-pressed={elegida}
                          className={FOCO}
                          onClick={() => setDatos({ ...datos, pagos })}
                        >
                          {label}
                        </Chip>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="mb-2 text-sm font-bold">¿Cuándo puedes revisarlo con un mecánico?</legend>
                  <div className="flex flex-wrap gap-2">
                    {DISPONIBILIDAD.map(({ value, label }) => {
                      const elegida = datos.disponibilidad === value;
                      return (
                        <Chip
                          key={value}
                          selected={elegida}
                          aria-pressed={elegida}
                          className={FOCO}
                          onClick={() => setDatos({ ...datos, disponibilidad: elegida ? null : value })}
                        >
                          {label}
                        </Chip>
                      );
                    })}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="ciudad-comprador" className="mb-2 block text-sm font-bold">
                    ¿En qué ciudad estás?
                  </label>
                  <Select
                    id="ciudad-comprador"
                    options={OPCIONES_CIUDAD}
                    placeholderOption=""
                    value={datos.ciudad}
                    onChange={(e) =>
                      setDatos({ ...datos, ciudad: e.target.value as PurchaseIntentPayload["ciudad"] })
                    }
                  />
                </div>
                {seguridad}
                <div className="sticky bottom-0 -mx-4 border-t border-line bg-ink px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:mx-0 sm:px-0">
                  <Button type="submit" size="lg" className={cn("w-full", FOCO)}>
                    Continuar
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
