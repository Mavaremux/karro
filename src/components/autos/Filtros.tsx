"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { ANIO_MAX, CIUDADES, MARCAS } from "@/lib/constants";
import { useFavoritos } from "@/lib/favoritos";
import {
  ORDENES,
  SIN_FILTROS,
  hayFiltros,
  urlExplorar,
  type Filtros as Valores,
} from "@/lib/filtros";
import { cn, formatearPrecio } from "@/lib/utils";

const PRECIOS = [3000, 5000, 8000, 10000, 15000, 20000, 30000, 50000];
const ANIOS = [
  ...Array.from({ length: ANIO_MAX - 1999 }, (_, i) => ANIO_MAX - i),
  1990, 1980, 1970,
];

/** Incluye el valor de la URL aunque no sea una de las opciones predefinidas. */
function conActual(lista: number[], actual: string): number[] {
  const n = Number(actual);
  return !actual || lista.includes(n) ? lista : [...lista, n].sort((a, b) => a - b);
}

export function Filtros({ valores }: { valores: Valores }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [actual, setActual] = useOptimistic(valores);

  const guardados = useFavoritos();
  const soloFavoritos = Boolean(actual.favoritos);

  function cambiar(cambio: Partial<Valores>) {
    const nuevos = { ...actual, ...cambio };
    iniciar(() => {
      setActual(nuevos);
      router.replace(urlExplorar(nuevos), { scroll: false });
    });
  }

  return (
    <div aria-busy={pendiente} className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Select
          aria-label="Marca"
          placeholderOption=""
          value={actual.marca}
          onChange={(e) => cambiar({ marca: e.target.value })}
          options={[{ value: "", label: "Toda marca" }, ...MARCAS]}
        />
        <Select
          aria-label="Precio máximo"
          placeholderOption=""
          value={actual.precio_max}
          onChange={(e) => cambiar({ precio_max: e.target.value })}
          options={[
            { value: "", label: "Todo precio" },
            ...conActual(PRECIOS, actual.precio_max).map((p) => ({
              value: String(p),
              label: `Hasta ${formatearPrecio(p)}`,
            })),
          ]}
        />
        <Select
          aria-label="Año desde"
          placeholderOption=""
          value={actual.anio}
          onChange={(e) => cambiar({ anio: e.target.value })}
          options={[
            { value: "", label: "Todo año" },
            ...conActual(ANIOS, actual.anio)
              .sort((a, b) => b - a)
              .map((a) => ({ value: String(a), label: `Desde ${a}` })),
          ]}
        />
        <Select
          aria-label="Ciudad"
          placeholderOption=""
          value={actual.ciudad}
          onChange={(e) => cambiar({ ciudad: e.target.value })}
          options={[{ value: "", label: "Toda ciudad" }, ...CIUDADES]}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Select
          aria-label="Ordenar por"
          placeholderOption=""
          value={actual.orden || "recientes"}
          onChange={(e) => cambiar({ orden: e.target.value === "recientes" ? "" : e.target.value })}
          options={ORDENES}
        />
        <button
          type="button"
          aria-pressed={soloFavoritos}
          disabled={!soloFavoritos && !guardados}
          onClick={() => cambiar({ favoritos: soloFavoritos ? "" : guardados })}
          className={cn(
            "flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition-colors disabled:text-mute",
            soloFavoritos ? "border-brand text-brand" : "border-line bg-card-2 text-fg"
          )}
        >
          <Heart size={16} fill={soloFavoritos ? "currentColor" : "none"} aria-hidden="true" />
          Solo favoritos
        </button>
        {hayFiltros(actual) && (
          <button
            type="button"
            onClick={() => cambiar({ ...SIN_FILTROS, orden: actual.orden })}
            className="col-span-2 min-h-[44px] justify-self-end px-2 text-sm font-bold text-brand sm:col-start-3"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
