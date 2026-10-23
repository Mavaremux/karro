"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Camera, X, AlertCircle } from "lucide-react";
import { subirImagen } from "@/lib/cloudinary";
import { Button } from "@/components/ui/Button";

interface Paso2Props {
  imagenes: string[];
  onChange: (imagenes: string[]) => void;
  onSiguiente: () => void;
  onAtras: () => void;
}

export function Paso2Fotos({
  imagenes,
  onChange,
  onSiguiente,
  onAtras,
}: Paso2Props) {
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState<number>(0);
  const [errorSubida, setErrorSubida] = useState<string | null>(null);
  const [usandoMock, setUsandoMock] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const MAX_FOTOS = 8;

  async function handleArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (imagenes.length + files.length > MAX_FOTOS) {
      setErrorSubida(`Solo puedes subir un máximo de ${MAX_FOTOS} fotos.`);
      return;
    }

    setSubiendo(true);
    setErrorSubida(null);
    setProgreso(10);

    try {
      const nuevasUrls: string[] = [];
      let totalCompletados = 0;

      // Subida en paralelo según sección 4
      const promesas = files.map(async (file) => {
        const resultado = await subirImagen(file, (p) => {
          // Barra de progreso interactiva
          setProgreso(Math.min(95, Math.round((p / files.length))));
        });
        if (resultado.isMock) setUsandoMock(true);
        totalCompletados++;
        setProgreso(Math.round((totalCompletados / files.length) * 100));
        return resultado.url;
      });

      const urls = await Promise.all(promesas);
      nuevasUrls.push(...urls);
      onChange([...imagenes, ...nuevasUrls]);
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al procesar las imágenes";
      setErrorSubida(mensaje);
    } finally {
      setSubiendo(false);
      setProgreso(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function eliminarFoto(index: number) {
    onChange(imagenes.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Aviso informativo de contingencia para Cloudinary */}
      {(!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || usandoMock) && (
        <div className="flex items-start gap-2.5 rounded-xl border border-brand/40 bg-card p-3 text-xs text-mute">
          <AlertCircle className="shrink-0 text-brand mt-0.5" size={16} />
          <div>
            <span className="font-semibold text-fg">Modo desarrollo activo: </span>
            Al no tener Cloudinary configurado aún, se usarán imágenes de muestra optimizadas para permitirte completar la prueba en Supabase.
          </div>
        </div>
      )}

      {/* Selector / Dropzone móvil */}
      <div
        onClick={() => !subiendo && inputRef.current?.click()}
        className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-card p-6 text-center transition-colors hover:border-brand/60 active:bg-card-2"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-card-2 text-brand">
          <Camera size={24} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-fg">
            Toca para agregar fotos
          </span>
          <span className="text-xs text-mute">
            Hasta 8 fotos (la primera será la portada)
          </span>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleArchivos}
          disabled={subiendo || imagenes.length >= MAX_FOTOS}
        />
      </div>

      {/* Barra de progreso durante la subida */}
      {subiendo && (
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs text-mute">
            <span>Comprimiendo y procesando fotos…</span>
            <span className="font-bold text-brand">{progreso}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-card-2">
            <div
              className="h-full bg-brand transition-all duration-300"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </div>
      )}

      {errorSubida && (
        <div className="rounded-xl border border-bad/30 bg-bad/10 p-3 text-xs text-bad">
          {errorSubida}
        </div>
      )}

      {/* Grilla de miniaturas */}
      {imagenes.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {imagenes.map((url, idx) => (
            <div
              key={idx}
              className="group relative aspect-video overflow-hidden rounded-xl border border-line bg-card-2"
            >
              <Image
                src={url}
                alt={`Foto ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold text-black">
                  Portada
                </span>
              )}
              <button
                type="button"
                onClick={() => eliminarFoto(idx)}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-fg transition-opacity hover:bg-bad"
                aria-label="Eliminar foto"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Acciones */}
      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1" onClick={onAtras}>
          Atrás
        </Button>
        <Button
          className="flex-1"
          disabled={imagenes.length === 0 || subiendo}
          onClick={onSiguiente}
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
