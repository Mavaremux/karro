"use client";

import { useState } from "react";
import { textoAnuncio, type Anuncio } from "@/lib/kit";

export type FormatoKit = "historia" | "post";
type Aviso = "copiado" | "descargada" | "fallo_copiar" | "fallo_imagen";

export const AVISOS_KIT: Record<Aviso, string> = {
  copiado: "Copiado: ya puedes pegarlo",
  descargada: "Imagen descargada",
  fallo_copiar: "No se pudo copiar",
  fallo_imagen: "No se pudo crear la imagen. Reintenta.",
};

/** Copiar el anuncio y compartir su imagen. Lo usan el kit de la ficha y la pantalla de éxito al publicar. */
export function useKit(auto: Anuncio & { id: string }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [creando, setCreando] = useState<FormatoKit | null>(null);

  async function compartir(formato: FormatoKit) {
    setAviso(null);
    setCreando(formato);
    try {
      const respuesta = await fetch(`/autos/${auto.id}/kit?formato=${formato}`);
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      const archivo = new File([await respuesta.blob()], `karro-${formato}.png`, { type: "image/png" });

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
      await navigator.clipboard.writeText(textoAnuncio(auto, `${window.location.origin}/autos/${auto.id}`));
      setAviso("copiado");
    } catch {
      setAviso("fallo_copiar");
    }
  }

  return { aviso, creando, compartir, copiar };
}
