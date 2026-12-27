"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ANCLA_AUTOS, MAX_BUSQUEDA, limpiarBusqueda, urlExplorar, type Filtros } from "@/lib/filtros";

export function Buscador({ filtros }: { filtros: Filtros }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();

  // La portada ocupa toda la pantalla: al buscar hay que bajar hasta los resultados.
  function buscar(q: string) {
    iniciar(() => router.replace(`${urlExplorar({ ...filtros, q })}#${ANCLA_AUTOS}`));
  }

  function borrar() {
    iniciar(() => router.replace(urlExplorar({ ...filtros, q: "" }), { scroll: false }));
  }

  return (
    // action y los campos ocultos: funciona como formulario normal si el JS aún no cargó.
    <form
      role="search"
      action={`/#${ANCLA_AUTOS}`}
      aria-busy={pendiente}
      onSubmit={(e) => {
        e.preventDefault();
        const campo = e.currentTarget.elements.namedItem("q") as HTMLInputElement;
        campo.blur(); // cierra el teclado para dejar ver los resultados
        buscar(limpiarBusqueda(campo.value));
      }}
      className="flex w-full items-center rounded-2xl border border-white/[0.1] bg-[#101012]/80 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_28px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 focus-within:border-brand/50 focus-within:shadow-[0_0_0_3px_rgba(255,106,0,0.12),0_28px_80px_-24px_rgba(0,0,0,0.9)]"
    >
      {Object.entries(filtros).map(
        ([clave, valor]) =>
          clave !== "q" && valor && <input key={clave} type="hidden" name={clave} value={valor} />
      )}
      <input
        // La key lo sincroniza cuando la búsqueda cambia desde "Limpiar filtros" o "atrás".
        key={filtros.q}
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
          className="flex h-11 w-11 shrink-0 items-center justify-center text-mute hover:text-fg"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-black transition hover:bg-brand-hover active:scale-[0.98] active:bg-brand-hover motion-reduce:transform-none sm:px-6"
      >
        <Search size={18} aria-hidden="true" />
        {pendiente ? "Buscando…" : "Buscar"}
      </button>
    </form>
  );
}
