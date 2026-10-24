"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Camera, X, RotateCcw, AlertCircle } from "lucide-react";
import { subirImagen } from "@/lib/cloudinary";
import { Button } from "@/components/ui/Button";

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
  onSiguiente: () => void;
  onAtras: () => void;
}

const MAX_FOTOS = 8;
const MAX_CONCURRENT = 3;

export function Paso2Fotos({
  imagenesSubidas,
  onChange,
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
  const fotosRef = useRef(fotos);

  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);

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
  const procesarElemento = async (id: string, file: File) => {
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
    } finally {
      // Al terminar este slot, revisamos si hay pendientes en espera
      revisarCola();
    }
  };

  const revisarCola = () => {
    const estadoActual = fotosRef.current;
    const enProgreso = estadoActual.filter(
      (f) => f.status === "comprimiendo" || f.status === "subiendo"
    ).length;

    const disponibles = MAX_CONCURRENT - enProgreso;
    if (disponibles <= 0) return;

    const pendientes = estadoActual.filter((f) => f.status === "pendiente");
    const aProcesar = pendientes.slice(0, disponibles);

    for (const item of aProcesar) {
      procesarElemento(item.id, item.file);
    }
  };

  function handleSeleccionArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorGlobal(null);
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (fotos.length + files.length > MAX_FOTOS) {
      setErrorGlobal(`Solo se permite un máximo de ${MAX_FOTOS} fotos en total.`);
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
      setFotos((prev) => {
        const actualizadas = [...prev, ...nuevosItems];
        fotosRef.current = actualizadas;
        return actualizadas;
      });

      // Disparar procesamiento de la nueva tanda
      setTimeout(() => revisarCola(), 0);
    }

    if (inputRef.current) inputRef.current.value = "";
  }

  function eliminarFoto(id: string) {
    setFotos((prev) => {
      const item = prev.find((f) => f.id === id);
      if (item?.abortController) {
        item.abortController.abort();
      }
      const filtradas = prev.filter((f) => f.id !== id);
      fotosRef.current = filtradas;
      return filtradas;
    });

    setTimeout(() => revisarCola(), 0);
  }

  function reintentarFoto(id: string) {
    const item = fotos.find((f) => f.id === id);
    if (!item) return;

    procesarElemento(item.id, item.file);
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

      {fotos.length < MAX_FOTOS && (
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
              De 1 a {MAX_FOTOS} fotos (JPG, PNG o WebP, máx. 15 MB)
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fotos.map((item, idx) => (
            <div
              key={item.id}
              className="relative aspect-video overflow-hidden rounded-xl border border-line bg-card-2"
            >
              <Image
                src={item.url || item.previewUrl}
                alt={`Foto ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
                unoptimized={item.previewUrl.startsWith("blob:")}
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
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5 bg-black/85 p-2 text-center">
                  <span className="text-[10px] text-bad font-medium line-clamp-2">
                    {item.errorMsg || "Error al subir"}
                  </span>
                  <button
                    type="button"
                    onClick={() => reintentarFoto(item.id)}
                    className="flex min-h-[32px] items-center gap-1 rounded-lg bg-card-2 px-2.5 py-1 text-[11px] font-bold text-fg border border-line hover:border-brand"
                  >
                    <RotateCcw size={12} />
                    <span>Reintentar</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => eliminarFoto(item.id)}
                className="absolute right-2 top-2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/80 text-fg transition-colors hover:bg-bad active:scale-95"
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
