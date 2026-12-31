"use client";

import { useRef, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import {
  ANCLA_AUTOS,
  MAX_BUSQUEDA,
  SIN_FILTROS,
  limpiarBusqueda,
  urlExplorar,
  type Filtros,
} from "@/lib/filtros";
import { cn, FOCO } from "@/lib/utils";

const POPULAR_SEARCHES = ["Toyota Corolla", "Ford Explorer", "Jeep Grand Cherokee", "Camionetas"] as const;

type PopularSearch = (typeof POPULAR_SEARCHES)[number];

export function HeroSearch({ filtros }: { filtros: Filtros }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const campo = useRef<HTMLInputElement>(null);

  // La portada ocupa toda la pantalla: al buscar hay que bajar hasta los resultados.
  function buscar(destino: Filtros) {
    iniciar(() => router.replace(`${urlExplorar(destino)}#${ANCLA_AUTOS}`));
  }

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    campo.current?.blur(); // cierra el teclado para dejar ver los resultados
    buscar({ ...filtros, q: limpiarBusqueda(campo.current?.value ?? "") });
  }

  // Un atajo empieza de cero: con otra marca o ciudad ya filtrada saldría vacío sin explicación.
  function handlePopular(q: PopularSearch) {
    if (campo.current) campo.current.value = q;
    buscar({ ...SIN_FILTROS, q });
  }

  function borrar() {
    iniciar(() => router.replace(urlExplorar({ ...filtros, q: "" }), { scroll: false }));
  }

  return (
    <>
      <form
        role="search"
        // action y los campos ocultos: funciona como formulario normal si el JS aún no cargó.
        action={`/#${ANCLA_AUTOS}`}
        aria-busy={pendiente}
        onSubmit={handleSearch}
        className="flex w-full items-center rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-md transition-[border-color,box-shadow] duration-200 focus-within:border-white/25 focus-within:ring-1 focus-within:ring-white/10"
      >
        {Object.entries(filtros).map(
          ([clave, valor]) =>
            clave !== "q" && valor && <input key={clave} type="hidden" name={clave} value={valor} />
        )}
        <input
          // La key lo sincroniza cuando la búsqueda cambia desde "Limpiar filtros" o "atrás".
          key={filtros.q}
          ref={campo}
          name="q"
          defaultValue={filtros.q}
          maxLength={MAX_BUSQUEDA}
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Buscar por marca o modelo"
          placeholder="Marca o modelo"
          className="min-h-[44px] min-w-0 flex-1 bg-transparent px-3 text-base text-fg placeholder:text-mute focus:outline-none"
        />
        {filtros.q && (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            onClick={borrar}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-mute hover:text-fg",
              FOCO
            )}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className={cn(
            "flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-black transition hover:bg-brand-hover active:scale-[0.98] active:bg-brand-hover motion-reduce:transform-none sm:px-6",
            FOCO
          )}
        >
          <Search size={18} aria-hidden="true" />
          {pendiente ? "Buscando…" : "Buscar"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center text-xs text-neutral-500">
        <span id="busquedas-populares" className="pr-1">
          Populares:
        </span>
        <ul aria-labelledby="busquedas-populares" className="contents">
          {POPULAR_SEARCHES.map((q, i) => (
            <li key={q} className="flex items-center">
              <button
                type="button"
                onClick={() => handlePopular(q)}
                className={cn(
                  "min-h-[44px] rounded-lg px-2 transition-colors duration-200 hover:text-neutral-200",
                  FOCO
                )}
              >
                {q}
              </button>
              {i < POPULAR_SEARCHES.length - 1 && (
                <span aria-hidden="true" className="text-neutral-700">
                  ·
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
