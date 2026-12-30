"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Car } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFavoritos } from "@/lib/favoritos";
import { condicionesBusqueda } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/client";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import { fotoRanura, type AutoRanura } from "./vista";

type Candidato = Omit<AutoRanura, "foto"> & { imagenes: string[] };

/** Contenido de la hoja: favoritos del dispositivo o, al escribir, resultados de la búsqueda. */
export function HojaElegir({ elegidos, onElegir }: { elegidos: string[]; onElegir: (auto: AutoRanura) => void }) {
  const favoritos = useFavoritos();
  const [texto, setTexto] = useState("");
  const [candidatos, setCandidatos] = useState<Candidato[] | "error" | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const buscando = condicionesBusqueda(texto).length > 0;

  // El foco va al título y no al buscador: en el teléfono, el teclado taparía los favoritos.
  useEffect(() => {
    const cuadro = requestAnimationFrame(() => titulo.current?.focus());
    return () => cancelAnimationFrame(cuadro);
  }, []);

  useEffect(() => {
    let vigente = true;
    const condiciones = condicionesBusqueda(texto);
    const espera = setTimeout(
      async () => {
        const guardados = favoritos.split(",").filter(Boolean);
        if (condiciones.length === 0 && guardados.length === 0) return setCandidatos([]);
        let consulta = createClient()
          .from("vehiculos")
          .select("id, marca, modelo, anio, precio_usd, imagenes")
          .eq("estado", "activo");
        if (condiciones.length === 0) consulta = consulta.in("id", guardados);
        for (const condicion of condiciones) consulta = consulta.or(condicion);
        const { data, error } = await consulta.limit(12).returns<Candidato[]>();
        if (vigente) setCandidatos(error ? "error" : data);
      },
      condiciones.length ? 300 : 0
    );
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [texto, favoritos]);

  const disponibles = Array.isArray(candidatos) ? candidatos.filter((a) => !elegidos.includes(a.id)) : null;

  return (
    // Alto fijo: la hoja no salta al cambiar los resultados.
    <div data-hoja className="flex h-[min(70dvh,34rem)] flex-col gap-4">
      <h2 ref={titulo} tabIndex={-1} className="pr-10 text-lg font-bold text-fg outline-none">
        Añadir carro
      </h2>
      <input
        type="search"
        aria-label="Buscar por marca, modelo o año"
        placeholder="Busca por marca, modelo o año"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        className={cn("min-h-[48px] shrink-0 rounded-xl border border-line bg-card-2 px-3 text-base text-fg placeholder:text-mute", FOCO)}
      />
      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-1">
        {!buscando && disponibles && disponibles.length > 0 && <h3 className="pb-1 text-sm text-mute">Tus favoritos</h3>}

        {candidatos === null && (
          <div aria-label="Cargando autos" className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}

        <p role="status" className="text-sm text-mute">
          {candidatos === "error"
            ? "No se pudo buscar. Revisa tu conexión y vuelve a escribir."
            : disponibles?.length === 0
              ? buscando
                ? "No hay otros autos activos con ese nombre."
                : "Aquí salen los autos que guardas con el corazón. También puedes buscar uno arriba."
              : null}
        </p>

        <ul>
          {disponibles?.map((auto) => {
            const foto = fotoRanura(auto.imagenes);
            return (
              <li key={auto.id}>
                <button
                  type="button"
                  onClick={() => {
                    const { imagenes, ...resto } = auto;
                    onElegir({ ...resto, foto: fotoRanura(imagenes) });
                  }}
                  className={cn(
                    "comparar-toque flex min-h-[72px] w-full items-center gap-3 rounded-xl py-2 text-left hover:bg-card-2 active:bg-card-2",
                    FOCO
                  )}
                >
                  <span className="relative flex h-14 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card-2">
                    {foto ? (
                      <Image src={foto} alt="" fill unoptimized className="object-cover" />
                    ) : (
                      <Car size={20} className="text-mute" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm break-words text-fg">
                      {auto.marca} {auto.modelo} {auto.anio}
                    </span>
                    <span className="block text-base font-bold text-fg tabular-nums">{formatearPrecio(auto.precio_usd)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
