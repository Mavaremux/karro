"use client";

import { useState } from "react";
import { ahorro, textoAnuncio } from "@/lib/kit";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import type { VehicleDetail } from "@/types/vehiculo";

type Formato = "historia" | "post";

const BOTON =
  "flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-card px-3 text-sm font-bold text-fg hover:bg-card-2 active:bg-card-2 disabled:opacity-50";

/** Lo que haría un consignador en redes, para que lo publique el propio dueño. */
export function KitVenta({ auto }: { auto: VehicleDetail }) {
  const [aviso, setAviso] = useState("");
  const [creando, setCreando] = useState<Formato | null>(null);
  const [comision, setComision] = useState("");
  const monto = ahorro(auto.precio_usd, comision);

  async function compartir(formato: Formato) {
    setAviso("");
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
      setAviso("Imagen descargada");
    } catch {
      setAviso("No se pudo crear la imagen. Reintenta.");
    } finally {
      setCreando(null);
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoAnuncio(auto, `${window.location.origin}/autos/${auto.id}`));
      setAviso("Texto copiado");
    } catch {
      setAviso("No se pudo copiar");
    }
  }

  return (
    <section id="kit-venta" aria-labelledby="kit-titulo" className="scroll-mt-28 border-t border-line py-8">
      <h2 id="kit-titulo" className="text-xl font-bold text-fg">
        Kit de venta
      </h2>
      <p className="mt-1 text-sm text-mute">Publica tu carro en tus redes sin pagarle a un consignador.</p>

      <div className="mt-4 grid max-w-md grid-cols-2 gap-2">
        {(["historia", "post"] as const).map((formato) => (
          <button
            key={formato}
            type="button"
            disabled={creando !== null}
            onClick={() => compartir(formato)}
            className={cn(BOTON, FOCO)}
          >
            {creando === formato ? "Creando…" : formato === "historia" ? "Imagen para historia" : "Imagen para post"}
          </button>
        ))}
        <button type="button" onClick={copiar} className={cn(BOTON, FOCO, "col-span-2")}>
          Copiar texto del anuncio
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-mute">
        {aviso}
      </p>

      <label className="mt-2 flex max-w-md flex-col gap-1 text-sm text-fg">
        ¿Cuánto te cobra un consignador? (%)
        <input
          inputMode="decimal"
          value={comision}
          onChange={(e) => setComision(e.target.value)}
          className={cn("min-h-[44px] rounded-xl border border-line bg-card px-3 text-base text-fg", FOCO)}
        />
      </label>
      {monto !== null && (
        <p className="mt-2 text-sm text-fg">
          Vendiendo por tu cuenta te ahorras <strong className="text-good">{formatearPrecio(monto)}</strong>.
        </p>
      )}
    </section>
  );
}
