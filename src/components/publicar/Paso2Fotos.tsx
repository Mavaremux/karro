"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Camera, X, RotateCcw, AlertCircle } from "lucide-react";
import { subirImagen } from "@/lib/cloudinary";
import { Button } from "@/components/ui/Button";
import { urlImagen } from "@/lib/utils";
import type { Perfil } from "@/types/vehiculo";
import { AvisoFotosConcesionario } from "./AvisoFotosConcesionario";

export type EstadoFoto = "pendiente" | "comprimiendo" | "subiendo" | "lista" | "error";

export interface ItemFoto {
  id: string;
  file: File;
  previewUrl: string;
  status: EstadoFoto;
  url?: string;
  errorMsg?: string;
  abortController?: AbortController;
}

interface Paso2Props {
  imagenesSubidas: string[];
  onChange: (urls: string[]) => void;
  tipoCuenta: Perfil["tipo"];
  maxFotos: number;
  onSiguiente: () => void;
  onAtras: () => void;
}

const MAX_CONCURRENT = 3;

export function Paso2Fotos({
  imagenesSubidas,
  onChange,
  tipoCuenta,
  maxFotos,
  onSiguiente,
  onAtras,
}: Paso2Props) {
  const [fotos, setFotos] = useState<ItemFoto[]>(() =>
    imagenesSubidas.map((url, idx) => ({
      id: `saved-${idx}-${url}`,
      file: new File([], `foto-${idx}.jpg`),
      previewUrl: url,
      status: "lista",
      url,
    }))
  );

  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Notificar al componente padre de las URLs listas
  useEffect(() => {
    const urlsValidas = fotos
      .filter((f) => f.status === "lista" && Boolean(f.url))
      .map((f) => f.url as string);
    onChange(urlsValidas);
  }, [fotos, onChange]);

  // Procesa un elemento y gestiona la cola de concurrencia
  const procesarElemento = useCallback(async (id: string, file: File) => {
    const controller = new AbortController();

    setFotos((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status: "comprimiendo",
              errorMsg: undefined,
              abortController: controller,
            }
          : f
      )
    );

    try {
      if (!mountedRef.current) return;

      setFotos((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: "subiendo" } : f))
      );

      const url = await subirImagen(file, { signal: controller.signal });

      if (!mountedRef.current) return;

      setFotos((prev) =>
        prev.map((f) =>
          f.id === id
            ? { ...f, status: "lista", url, abortController: undefined }
            : f
        )
      );
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      const mensaje =
        err instanceof Error ? err.message : "Error al procesar la foto";

      if (mensaje.includes("cancelada")) return;

      setFotos((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                status: "error",
                errorMsg: mensaje,
                abortController: undefined,
              }
            : f
        )
      );
    }
  }, []);

  // Cola derivada del estado: cada cambio en `fotos` llena los cupos libres.
  useEffect(() => {
    const enProgreso = fotos.filter(
      (f) => f.status === "comprimiendo" || f.status === "subiendo"
    ).length;

    fotos
      .filter((f) => f.status === "pendiente")
      .slice(0, Math.max(0, MAX_CONCURRENT - enProgreso))
      .forEach((f) => procesarElemento(f.id, f.file));
  }, [fotos, procesarElemento]);

  function handleSeleccionArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorGlobal(null);
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (fotos.length + files.length > maxFotos) {
      setErrorGlobal(`Solo se permite un máximo de ${maxFotos} fotos en total.`);
      return;
    }

    const nuevosItems: ItemFoto[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setErrorGlobal(
          `"${file.name}" no es válido. Solo se admiten JPG, PNG o WebP.`
        );
        continue;
      }

      if (file.size > 15 * 1024 * 1024) {
        setErrorGlobal(`"${file.name}" supera el límite de 15 MB.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      const uniqueId = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${file.name}-${file.size}-${i}`;

      nuevosItems.push({
        id: uniqueId,
        file,
        previewUrl,
        status: "pendiente",
      });
    }

    if (nuevosItems.length > 0) {
      setFotos((prev) => [...prev, ...nuevosItems]);
    }

    if (inputRef.current) inputRef.current.value = "";
  }

  function eliminarFoto(id: string) {
    setFotos((prev) => {
      const item = prev.find((f) => f.id === id);
      if (item?.abortController) {
        item.abortController.abort();
      }
      return prev.filter((f) => f.id !== id);
    });
  }

  function reintentarFoto(id: string) {
    // Vuelve a la cola, así respeta el límite de subidas simultáneas.
    setFotos((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: "pendiente", errorMsg: undefined } : f
      )
    );
  }

  const fotosListas = fotos.filter((f) => f.status === "lista").length;
  const procesando = fotos.some(
    (f) =>
      f.status === "pendiente" ||
      f.status === "comprimiendo" ||
      f.status === "subiendo"
  );
  const puedeContinuar = fotosListas >= 1 && !procesando;

  return (
    <div className="flex flex-col gap-5">
      {errorGlobal && (
        <div className="flex items-start gap-2 rounded-xl border border-bad/30 bg-bad/10 p-3 text-xs text-bad">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{errorGlobal}</span>
        </div>
      )}

      {fotos.length < maxFotos && (
        <div
          onClick={() => inputRef.current?.click()}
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
              De 1 a {maxFotos} fotos (JPG, PNG o WebP, máx. 15 MB)
            </span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleSeleccionArchivos}
          />
        </div>
      )}

      {fotos.length > 0 && (
        <div className="-mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <p className="text-sm font-bold text-fg tabular-nums">
            {fotos.length} / {maxFotos} fotos
          </p>
          <AvisoFotosConcesionario tipoCuenta={tipoCuenta} fotos={fotos.length} />
        </div>
      )}

      {fotos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fotos.map((item, idx) => (
            <div
              key={item.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-line bg-card-2"
            >
              <Image
                // Miniatura: con 16 fotos, los originales de 1600px ahogan un teléfono modesto.
                src={urlImagen(item.url, "f_auto,q_auto,c_fill,w_400,h_400") ?? item.previewUrl}
                alt={`Foto ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
                unoptimized
              />

              {/* La primera foto es la portada fija (sin reordenamiento) */}
              {idx === 0 && (
                <span className="absolute left-2 top-2 z-10 rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold text-black">
                  Portada
                </span>
              )}

              {/* Indicador de estado */}
              {(item.status === "pendiente" ||
                item.status === "comprimiendo" ||
                item.status === "subiendo") && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1 bg-black/75 p-2 text-center">
                  <span className="h-2 w-2 animate-ping rounded-full bg-brand" />
                  <span className="text-[11px] font-semibold text-fg">
                    {item.status === "pendiente"
                      ? "En cola…"
                      : item.status === "comprimiendo"
                      ? "Optimizando…"
                      : "Subiendo…"}
                  </span>
                </div>
              )}

              {item.status === "error" && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-end gap-1.5 bg-black/85 p-2 text-center">
                  <span className="text-[10px] text-bad font-medium line-clamp-2">
                    {item.errorMsg || "Error al subir"}
                  </span>
                  <button
                    type="button"
                    onClick={() => reintentarFoto(item.id)}
                    className="flex min-h-[44px] items-center gap-1 rounded-lg bg-card-2 px-2.5 py-1 text-[11px] font-bold text-fg border border-line hover:border-brand"
                  >
                    <RotateCcw size={12} />
                    <span>Reintentar</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => eliminarFoto(item.id)}
                className="absolute right-1 top-1 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/80 text-fg transition-colors hover:bg-bad active:scale-95"
                aria-label="Quitar foto"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1" onClick={onAtras}>
          Atrás
        </Button>
        <Button
          className="flex-1"
          disabled={!puedeContinuar}
          onClick={onSiguiente}
        >
          {procesando ? "Subiendo fotos…" : "Continuar"}
        </Button>
      </div>
    </div>
  );
}
