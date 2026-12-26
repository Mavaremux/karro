"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";
import { ANIO_MAX, CIUDADES, MARCAS } from "@/lib/constants";
import { urlExplorar, type Filtros as Valores } from "@/lib/filtros";
import { formatearPrecio } from "@/lib/utils";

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

  function cambiar(cambio: Partial<Valores>) {
    const nuevos = { ...actual, ...cambio };
    iniciar(() => {
      setActual(nuevos);
      router.replace(urlExplorar(nuevos), { scroll: false });
    });
  }

  const hayFiltros = Object.values(actual).some(Boolean);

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
      {hayFiltros && (
        <button
          type="button"
          onClick={() => cambiar({ marca: "", ciudad: "", precio_max: "", anio: "" })}
          className="min-h-[44px] self-end px-2 text-xs font-bold text-brand"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
