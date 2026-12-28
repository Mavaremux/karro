"use client";

import { useState } from "react";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { CIUDADES, DISPONIBILIDAD, FORMAS_PAGO } from "@/lib/constants";
import { cn, FOCO, formatearPrecio, urlWhatsApp } from "@/lib/utils";
import type { PurchaseIntentPayload } from "@/types/vehiculo";

const SIN_INTENCION: PurchaseIntentPayload = { pagos: [], ciudad: "", disponibilidad: null };

const OPCIONES_CIUDAD = [
  { value: "", label: "Sin indicar" },
  // "Otra" no le dice nada al vendedor.
  ...CIUDADES.filter((c) => c !== "Otra").map((c) => ({ value: c, label: c })),
];

function redactarMensaje(nombre: string, { pagos, ciudad, disponibilidad }: PurchaseIntentPayload): string {
  const formas = FORMAS_PAGO.filter((f) => pagos.includes(f.value)).map((f) => f.label);
  const cuando = DISPONIBILIDAD.find((d) => d.value === disponibilidad)?.label.toLowerCase();
  return [
    `Hola, vi tu ${nombre} en KARRO y me interesa comprarlo. ¿Sigue disponible?`,
    formas.length > 0 && `Forma de pago: ${formas.join(", ")}.`,
    ciudad && `Estoy en ${ciudad}.`,
    cuando && `Puedo ir a revisarlo con un mecánico ${cuando}.`,
  ]
    .filter(Boolean)
    .join("\n");
}

interface VehicleContactModalProps {
  abierto: boolean;
  onCerrar: () => void;
  vehiculo: { nombre: string; precio_usd: number };
  /** null si el vendedor guardó un número inválido. */
  whatsapp: string | null;
}

/** Paso previo a WhatsApp. Las respuestas solo redactan el mensaje: KARRO no las guarda. */
export function VehicleContactModal({ abierto, onCerrar, vehiculo, whatsapp }: VehicleContactModalProps) {
  const [intencion, setIntencion] = useState(SIN_INTENCION);
  const { pagos, ciudad, disponibilidad } = intencion;

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Contactar al vendedor">
      <h2 className="pr-10 text-xl font-bold">Contactar al vendedor</h2>
      <p className="mt-1 text-sm break-words text-mute">
        {vehiculo.nombre}, {formatearPrecio(vehiculo.precio_usd)}
      </p>

      {whatsapp ? (
        <div className="mt-5 flex flex-col gap-5">
          <p className="text-sm text-fg">
            Cuéntale al vendedor cómo quieres comprar. Todo es opcional y se agrega a tu mensaje.
          </p>
          <fieldset>
            <legend className="mb-2 text-sm font-bold">¿Cómo pagarías?</legend>
            <div className="flex flex-wrap gap-2">
              {FORMAS_PAGO.map(({ value, label }) => {
                const elegida = pagos.includes(value);
                return (
                  <Chip
                    key={value}
                    selected={elegida}
                    aria-pressed={elegida}
                    className={FOCO}
                    onClick={() =>
                      setIntencion({
                        ...intencion,
                        pagos: elegida ? pagos.filter((p) => p !== value) : [...pagos, value],
                      })
                    }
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
                const elegida = disponibilidad === value;
                return (
                  <Chip
                    key={value}
                    selected={elegida}
                    aria-pressed={elegida}
                    className={FOCO}
                    onClick={() => setIntencion({ ...intencion, disponibilidad: elegida ? null : value })}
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
              value={ciudad}
              onChange={(e) => setIntencion({ ...intencion, ciudad: e.target.value })}
            />
          </div>
          <a
            href={urlWhatsApp(whatsapp, redactarMensaje(vehiculo.nombre, intencion))}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand font-bold text-black transition-colors hover:bg-brand-hover active:bg-brand-hover",
              FOCO
            )}
          >
            <MessageCircle size={20} aria-hidden="true" />
            Continuar en WhatsApp
          </a>
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-line p-3.5 text-sm">
          Este vendedor no dejó un número de WhatsApp válido.
        </p>
      )}

      <p className="mt-5 flex gap-2 text-xs text-mute">
        <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
        KARRO no procesa pagos ni retiene dinero. Revisa el vehículo y su documentación en persona antes de
        transferir o entregar efectivo.
      </p>
    </Modal>
  );
}
