"use client";

import { useState } from "react";
import { ahorro } from "@/lib/kit";
import { AVISOS_KIT, useKit } from "@/lib/useKit";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import type { VehicleDetail } from "@/types/vehiculo";

const BOTON =
  "flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-card px-3 text-sm font-bold text-fg hover:bg-card-2 active:bg-card-2 disabled:opacity-50";

/** Lo que haría un consignador en redes, para que lo publique el propio dueño. */
export function KitVenta({ auto }: { auto: VehicleDetail }) {
  const { aviso, creando, compartir, copiar } = useKit(auto);
  const [comision, setComision] = useState("");
  const monto = ahorro(auto.precio_usd, comision);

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
        {aviso && AVISOS_KIT[aviso]}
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
