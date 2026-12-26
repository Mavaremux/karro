"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { MAX_BUSQUEDA, limpiarBusqueda, urlExplorar, type Filtros } from "@/lib/filtros";

export function Buscador({ filtros }: { filtros: Filtros }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();

  function buscar(q: string) {
    iniciar(() => router.replace(urlExplorar({ ...filtros, q }), { scroll: false }));
  }

  return (
    // action y los campos ocultos: funciona como formulario normal si el JS aún no cargó.
    <form
      role="search"
      action="/"
      aria-busy={pendiente}
      onSubmit={(e) => {
        e.preventDefault();
        const campo = e.currentTarget.elements.namedItem("q") as HTMLInputElement;
        campo.blur(); // cierra el teclado para dejar ver los resultados
        buscar(limpiarBusqueda(campo.value));
      }}
      className="flex w-full max-w-xl items-center rounded-xl border border-line bg-card-2 p-1 transition-colors focus-within:border-brand"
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
          onClick={() => buscar("")}
          className="flex h-11 w-11 shrink-0 items-center justify-center text-mute hover:text-fg"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-black hover:bg-brand-hover active:bg-brand-hover"
      >
        <Search size={18} aria-hidden="true" />
        {pendiente ? "Buscando…" : "Buscar"}
      </button>
    </form>
  );
}
