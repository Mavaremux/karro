"use client";

import { ModalConcesionarios } from "@/components/layout/ModalConcesionarios";
import { MAX_FOTOS_CONCESIONARIO } from "@/lib/constants";
import type { Perfil } from "@/types/vehiculo";

const DESDE = 6;

/** Solo a particulares que ya están cerca de su tope. */
export function AvisoFotosConcesionario({ tipoCuenta, fotos }: { tipoCuenta: Perfil["tipo"]; fotos: number }) {
  if (tipoCuenta !== "particular" || fotos < DESDE) return null;
  return (
    <ModalConcesionarios className="min-h-[44px] text-left text-xs text-mute underline underline-offset-4 hover:text-fg">
      ¿Eres concesionario? Sube hasta {MAX_FOTOS_CONCESIONARIO} fotos por anuncio
    </ModalConcesionarios>
  );
}
