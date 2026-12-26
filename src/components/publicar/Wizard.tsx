"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2 } from "lucide-react";
import { ZodError } from "zod";
import { createClient } from "@/lib/supabase/client";
import { vehiculoSchema } from "@/lib/validators";
import { Paso1Datos, type DatosVehiculoPaso1 } from "./Paso1Datos";
import { Paso2Fotos } from "./Paso2Fotos";
import { Paso3Contacto } from "./Paso3Contacto";

interface WizardProps {
  initialWhatsapp?: string;
}

export function Wizard({ initialWhatsapp = "" }: WizardProps) {
  const supabase = createClient();

  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [cargando, setCargando] = useState(false);
  const [publicadoExito, setPublicadoExito] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);

  // Estado único y centralizado según regla de la sección 4 de contexto.md
  const [formulario, setFormulario] = useState<{
    datos: Partial<DatosVehiculoPaso1>;
    imagenes: string[];
    whatsapp: string;
    descripcion: string;
  }>({
    datos: {},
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
      // 1. Validar esquema completo con Zod en cliente
      const payloadValidado = vehiculoSchema.parse({
        marca: formulario.datos.marca,
        modelo: formulario.datos.modelo,
        anio: formulario.datos.anio,
        precio_usd: formulario.datos.precio_usd,
        km: formulario.datos.km,
        transmision: formulario.datos.transmision,
        combustible: formulario.datos.combustible,
        ciudad: formulario.datos.ciudad,
        descripcion: formulario.descripcion || undefined,
        whatsapp: formulario.whatsapp,
        imagenes: formulario.imagenes,
      });

      // 2. Insertar en Supabase.
      // SEGURIDAD: user_id NUNCA se envía desde el cliente.
      // La columna tiene default auth.uid() y las políticas RLS lo imponen.
      const { error } = await supabase.from("vehiculos").insert({
        marca: payloadValidado.marca,
        modelo: payloadValidado.modelo,
        anio: payloadValidado.anio,
        precio_usd: payloadValidado.precio_usd,
        km: payloadValidado.km ?? null,
        transmision: payloadValidado.transmision ?? null,
        combustible: payloadValidado.combustible ?? null,
        ciudad: payloadValidado.ciudad,
        descripcion: payloadValidado.descripcion ?? null,
        whatsapp: payloadValidado.whatsapp,
        imagenes: payloadValidado.imagenes,
        estado: "activo",
      });

      if (error) {
        console.error("Publicar:", error.code, error.message);
        // 42501 / PGRST301: la base ya no reconoce la sesión.
        throw new Error(
          error.code === "42501" || error.code === "PGRST301"
            ? "Tu sesión venció. Inicia sesión en otra pestaña y vuelve a tocar Publicar."
            : "No se pudo registrar el vehículo. Por favor, intenta de nuevo."
        );
      }

      setPublicadoExito(true);
    } catch (err: unknown) {
      const mensaje =
        err instanceof ZodError
          ? err.issues[0].message
          : err instanceof Error
          ? err.message
          : "Ocurrió un error inesperado al publicar. Por favor, reintenta.";
      setErrorGlobal(mensaje);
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
            Tu publicación ya está activa en KARRO. Los compradores podrán contactarte directamente por WhatsApp.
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
            onSiguiente={() => setPaso(2)}
          />
        )}

        {paso === 2 && (
          <Paso2Fotos
            imagenesSubidas={formulario.imagenes}
            onChange={setImagenes}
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
