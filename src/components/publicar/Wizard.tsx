"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2 } from "lucide-react";
import { publicarVehiculo } from "@/app/publicar/actions";
import type { EspecificacionesExtra, Perfil } from "@/types/vehiculo";
import { Paso1Datos, type DatosVehiculoPaso1 } from "./Paso1Datos";
import { Paso2Fotos } from "./Paso2Fotos";
import { Paso3Contacto } from "./Paso3Contacto";

interface WizardProps {
  initialWhatsapp?: string;
  tipoCuenta: Perfil["tipo"];
  maxFotos: number;
}

const SIN_EXTRAS: EspecificacionesExtra = {
  estado_cauchos: null,
  aire_acondicionado: null,
  cantidad_duenos: null,
  papeles: null,
  llaves: null,
  color: null,
  placa_ultimo_digito: null,
  condicion_tags: [],
};

export function Wizard({ initialWhatsapp = "", tipoCuenta, maxFotos }: WizardProps) {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [cargando, setCargando] = useState(false);
  const [publicadoExito, setPublicadoExito] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);

  // Estado único y centralizado según regla de la sección 4 de contexto.md
  const [formulario, setFormulario] = useState<{
    datos: Partial<DatosVehiculoPaso1>;
    extras: EspecificacionesExtra;
    imagenes: string[];
    whatsapp: string;
    descripcion: string;
  }>({
    datos: {},
    extras: SIN_EXTRAS,
    imagenes: [],
    whatsapp: initialWhatsapp,
    descripcion: "",
  });

  // Identidad estable: Paso2Fotos lo usa como dependencia de un efecto.
  const setImagenes = useCallback(
    (imagenes: string[]) => setFormulario((prev) => ({ ...prev, imagenes })),
    []
  );

  async function handlePublicar() {
    if (cargando) return; // Protección estricta contra doble envío
    setErrorGlobal(null);
    setCargando(true);

    try {
      // La acción valida con Zod y pone el dueño: aquí nunca se envía user_id.
      const fallo = await publicarVehiculo({
        ...formulario.datos,
        ...formulario.extras,
        descripcion: formulario.descripcion || undefined,
        whatsapp: formulario.whatsapp,
        imagenes: formulario.imagenes,
      });
      if (fallo) return setErrorGlobal(fallo);

      setPublicadoExito(true);
    } catch {
      setErrorGlobal("Sin conexión. Tus datos siguen aquí: reintenta.");
    } finally {
      setCargando(false);
    }
  }

  // Pantalla de éxito tras publicar
  if (publicadoExito) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-card p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-good/10 text-good">
            <CheckCircle2 size={36} strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-bold text-fg">¡Auto publicado con éxito!</h2>
          <p className="text-sm text-mute">
            Tu publicación ya está activa en KARRO. Los compradores podrán contactarte directamente por WhatsApp. En Mis autos tienes el kit de venta para publicarlo en tus redes.
          </p>
          <div className="mt-4 flex w-full flex-col gap-3">
            <Link
              href="/mis-autos"
              className="flex min-h-[48px] items-center justify-center rounded-xl bg-brand font-bold text-black active:bg-brand-hover"
            >
              Ver en Mis autos
            </Link>
            <Link
              href="/"
              className="flex min-h-[48px] items-center justify-center rounded-xl border border-line font-bold text-fg active:bg-card-2"
            >
              Ir al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-6">
      {/* Indicador de 3 pasos */}
      <div className="mb-6 flex items-center justify-between">
        {[
          { num: 1, label: "Datos" },
          { num: 2, label: "Fotos" },
          { num: 3, label: "Contacto" },
        ].map((item, idx) => {
          const completado = paso > item.num;
          const activo = paso === item.num;

          return (
            <div key={item.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    completado
                      ? "bg-good text-black"
                      : activo
                      ? "bg-brand text-black"
                      : "bg-card-2 text-mute border border-line"
                  }`}
                >
                  {completado ? <Check size={16} strokeWidth={3} /> : item.num}
                </div>
                <span
                  className={`mt-1 text-[11px] font-medium ${
                    activo ? "text-fg" : "text-mute"
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`mx-2 mb-4 h-0.5 flex-1 transition-colors ${
                    paso > item.num ? "bg-good" : "bg-line"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Contenedor del paso activo */}
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-6 shadow-sm">
        {paso === 1 && (
          <Paso1Datos
            datos={formulario.datos}
            onChange={(nuevosDatos) =>
              setFormulario((prev) => ({
                ...prev,
                datos: { ...prev.datos, ...nuevosDatos },
              }))
            }
            extras={formulario.extras}
            onExtras={(cambio) =>
              setFormulario((prev) => ({ ...prev, extras: { ...prev.extras, ...cambio } }))
            }
            onSiguiente={() => setPaso(2)}
          />
        )}

        {paso === 2 && (
          <Paso2Fotos
            imagenesSubidas={formulario.imagenes}
            onChange={setImagenes}
            tipoCuenta={tipoCuenta}
            maxFotos={maxFotos}
            onSiguiente={() => setPaso(3)}
            onAtras={() => setPaso(1)}
          />
        )}

        {paso === 3 && (
          <Paso3Contacto
            whatsapp={formulario.whatsapp}
            descripcion={formulario.descripcion}
            onChange={(campos) =>
              setFormulario((prev) => ({
                ...prev,
                ...campos,
              }))
            }
            onSubmit={handlePublicar}
            onAtras={() => setPaso(2)}
            cargando={cargando}
          />
        )}
      </div>

      {/* Debajo del formulario: queda junto al botón que se acaba de tocar. */}
      {errorGlobal && (
        <div role="alert" className="mt-4 rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad">
          {errorGlobal}
        </div>
      )}
    </div>
  );
}
