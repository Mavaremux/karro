import { cn } from "@/lib/utils";
import type { Estadisticas } from "@/types/vehiculo";

export function EstadisticasVendedor({ publicados_total, vendidos_total, tasa_cierre_pct }: Estadisticas) {
  const tasa = publicados_total === 0 ? null : tasa_cierre_pct;

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-3 gap-3">
        {[
          ["Tasa de cierre", tasa === null ? "—" : `${tasa}%`],
          ["Vendidos", vendidos_total],
          ["Publicados", publicados_total],
        ].map(([nombre, valor]) => (
          <div key={nombre} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="text-xs text-mute">{nombre}</dt>
            <dd className="text-xl font-bold text-fg tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>
      <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-line">
        <div
          className={cn("h-full rounded-full", (tasa ?? 0) >= 50 ? "bg-good" : "bg-brand")}
          style={{ width: `${tasa ?? 0}%` }}
        />
      </div>
      <p className="text-xs text-mute">
        Histórico desde la creación de la cuenta (incluye anuncios eliminados; ventas declaradas por el
        vendedor).
      </p>
    </div>
  );
}
