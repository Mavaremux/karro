import Link from "next/link";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import { SelloVerificado } from "./SelloVerificado";
import type { AutoVista } from "./vista";

/** Después de comparar toca ir a uno. Misma rejilla que las filas: cada columna sigue siendo su auto. */
export function Cierre({ autos, nombres, rejilla }: { autos: AutoVista[]; nombres: string[]; rejilla: string }) {
  return (
    <section aria-labelledby="cierre-titulo" className="border-t border-line pt-8 pb-4">
      <h2 id="cierre-titulo" className="text-2xl leading-tight font-bold text-balance text-fg">
        ¿Cuál vas a ver primero?
      </h2>
      <ActivarEnViewport className="mt-5">
        <ul className={cn("grid gap-3", rejilla)}>
          {autos.map((a, i) => (
            <li
              key={a.id}
              className="karro-entrar flex min-w-0 flex-col"
              style={{ "--delay": `${i * 60}ms` } as React.CSSProperties}
            >
              <h3 className="sr-only">{nombres[i]}</h3>
              <p className="text-base font-bold whitespace-nowrap text-fg tabular-nums sm:text-2xl">
                {formatearPrecio(a.precio_usd)}
              </p>
              <p className="mt-1 mb-4 overflow-hidden text-sm leading-snug text-ellipsis text-mute">
                {a.detalle ? (a.detalle.vendedor ?? "Vendedor sin nombre") : "Cargando…"}
                {a.detalle?.verificado && <SelloVerificado />}
              </p>
              <Link
                href={`/autos/${a.id}`}
                aria-label={`Ver carro: ${nombres[i]}`}
                className={cn(
                  "comparar-toque mt-auto flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-card px-2 text-sm font-bold whitespace-nowrap text-fg hover:bg-card-2 active:bg-card-2",
                  FOCO
                )}
              >
                Ver carro
              </Link>
            </li>
          ))}
        </ul>
      </ActivarEnViewport>
    </section>
  );
}
