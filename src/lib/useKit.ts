"use client";

import { useEffect, useRef, useState } from "react";
import { textoAnuncio, type Anuncio } from "@/lib/kit";

export type FormatoKit = "historia" | "post";
type Aviso = "copiado" | "descargada" | "fallo_copiar" | "fallo_imagen";

export const AVISOS_KIT: Record<Aviso, string> = {
  copiado: "Copiado: ya puedes pegarlo",
  descargada: "Imagen descargada",
  fallo_copiar: "No se pudo copiar",
  fallo_imagen: "No se pudo crear la imagen. Reintenta.",
};

async function pedirImagen(id: string, formato: FormatoKit): Promise<File> {
  const respuesta = await fetch(`/autos/${id}/kit?formato=${formato}`);
  if (!respuesta.ok) throw new Error(String(respuesta.status));
  return new File([await respuesta.blob()], `karro-${formato}.png`, { type: "image/png" });
}

type Vista = { estado: "cargando" | "error" } | { estado: "lista"; url: string };

/**
 * Vista previa de la historia, copiar el enlace y compartir las imágenes. La vista previa y "Compartir
 * historia" usan el mismo archivo: no se descarga dos veces y el iPhone acepta compartirlo al primer toque.
 */
export function useKit(auto: Anuncio & { id: string }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [creando, setCreando] = useState<FormatoKit | null>(null);
  const [vista, setVista] = useState<Vista>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const marco = useRef<HTMLDivElement>(null);
  const historia = useRef<File | null>(null);
  const { id } = auto;

  // En la ficha el kit queda lejos del inicio: la imagen (cerca de 1 MB) se pide al acercarse.
  useEffect(() => {
    if (!marco.current) return;
    let vigente = true;
    let url = "";
    const observador = new IntersectionObserver(
      async ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        try {
          const archivo = await pedirImagen(id, "historia");
          if (!vigente) return;
          historia.current = archivo;
          url = URL.createObjectURL(archivo);
          setVista({ estado: "lista", url });
        } catch {
          if (vigente) setVista({ estado: "error" });
        }
      },
      { rootMargin: "300px" }
    );
    observador.observe(marco.current);
    return () => {
      vigente = false;
      observador.disconnect();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, intento]);

  function reintentar() {
    setVista({ estado: "cargando" });
    setIntento((n) => n + 1);
  }

  async function compartir(formato: FormatoKit) {
    setAviso(null);
    setCreando(formato);
    try {
      const archivo = (formato === "historia" && historia.current) || (await pedirImagen(id, formato));

      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [archivo] })) {
        try {
          await navigator.share({ files: [archivo] });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          // iOS a veces rechaza compartir tras esperar la descarga: se guarda el archivo.
        }
      }
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(archivo);
      enlace.download = archivo.name;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000);
      setAviso("descargada");
    } catch {
      setAviso("fallo_imagen");
    } finally {
      setCreando(null);
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoAnuncio(auto, `${window.location.origin}/autos/${id}`));
      setAviso("copiado");
    } catch {
      setAviso("fallo_copiar");
    }
  }

  return { aviso, creando, vista, marco, compartir, copiar, reintentar };
}
