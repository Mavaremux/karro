"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { Car, Check, Share2, X } from "lucide-react";
import { alternarSeleccion, guardarSeleccion, leerSeleccion, useHidratado } from "@/lib/comparar";
import { MAX_COMPARAR } from "@/lib/comparar-logica";
import { useFavoritos } from "@/lib/favoritos";
import { condicionesBusqueda } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/client";
import { cn, FOCO, formatearPrecio, urlImagen } from "@/lib/utils";

type Candidato = { id: string; marca: string; modelo: string; anio: number; precio_usd: number; imagenes: string[] };

const COLUMNAS = "id, marca, modelo, anio, precio_usd, imagenes";

export function SelectorComparar({ elegidos }: { elegidos: { id: string; nombre: string }[] }) {
  // Optimista: dos toques seguidos no parten de la misma selección mientras responde el servidor.
  const [ids, setIds] = useOptimistic(elegidos.map((e) => e.id));
  const router = useRouter();
  const hidratado = useHidratado();
  const favoritos = useFavoritos();
  const [texto, setTexto] = useState("");
  const [candidatos, setCandidatos] = useState<Candidato[] | null>(null);
  const [aviso, setAviso] = useState("");
  const [pendiente, iniciar] = useTransition();
  const clave = elegidos.map((e) => e.id).join(",");

  // Llegar sin ids (barra inferior) recupera la última selección; con ids, se recuerdan.
  useEffect(() => {
    if (clave) return guardarSeleccion(clave.split(","));
    // Un enlace sin ningún auto disponible no se recuerda: el aviso saldría en cada visita.
    if (new URLSearchParams(window.location.search).has("ids")) return guardarSeleccion([]);
    const previos = leerSeleccion();
    if (previos.length) router.replace(`/comparar?ids=${previos.join(",")}`, { scroll: false });
  }, [clave, router]);

  useEffect(() => {
    let vigente = true;
    const condiciones = condicionesBusqueda(texto);
    const espera = setTimeout(async () => {
      const guardados = favoritos.split(",").filter(Boolean);
      if (condiciones.length === 0 && guardados.length === 0) return setCandidatos([]);
      let consulta = createClient().from("vehiculos").select(COLUMNAS).eq("estado", "activo");
      if (condiciones.length === 0) consulta = consulta.in("id", guardados);
      for (const condicion of condiciones) consulta = consulta.or(condicion);
      const { data, error } = await consulta.limit(12).returns<Candidato[]>();
      if (!vigente) return;
      if (error) setAviso("No se pudo buscar. Reintenta.");
      setCandidatos(data ?? []);
    }, 300);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [texto, favoritos]);

  function elegir(id: string) {
    const nuevo = alternarSeleccion(ids, id);
    if (nuevo.lleno) return setAviso(`Ya tienes ${MAX_COMPARAR}. Quita uno para añadir otro.`);
    setAviso("");
    guardarSeleccion(nuevo.ids);
    iniciar(() => {
      setIds(nuevo.ids);
      router.replace(`/comparar?ids=${nuevo.ids.join(",")}`, { scroll: false });
    });
  }

  async function compartir() {
    // Desde la selección y no desde la barra: así no viajan los autos ya vendidos.
    const url = `${window.location.origin}/comparar?ids=${clave}`;
    try {
      if (typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "Comparación en KARRO", url });
      } else {
        await navigator.clipboard.writeText(url);
        setAviso("Enlace copiado");
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setAviso("No se pudo compartir");
    }
  }

  return (
    <section aria-label="Elegir autos" className="flex flex-col gap-3" aria-busy={pendiente}>
      {elegidos.length >= 2 && (
        <button
          type="button"
          onClick={compartir}
          className={cn("flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-line bg-card px-3.5 text-sm font-bold text-fg", FOCO)}
        >
          <Share2 size={18} aria-hidden="true" />
          Compartir comparación
        </button>
      )}

      {elegidos.length > 0 && (
        <ul aria-label={`Elegidos: ${elegidos.length} de ${MAX_COMPARAR}`} className="flex flex-wrap gap-2">
          {elegidos.map(({ id, nombre }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => elegir(id)}
                aria-label={`Quitar ${nombre}`}
                className={cn("flex min-h-[44px] items-center gap-2 rounded-xl border border-brand/40 bg-brand/10 px-3 text-sm font-bold text-fg", FOCO)}
              >
                {nombre}
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <label className="flex flex-col gap-1 text-sm font-bold text-fg">
        Añadir un carro
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Busca por marca o modelo"
          className={cn("min-h-[44px] rounded-xl border border-line bg-card px-3 text-base font-normal text-fg", FOCO)}
        />
      </label>

      <p role="status" className="min-h-5 text-sm text-fg">
        {aviso}
      </p>

      {hidratado && candidatos?.length === 0 && (
        <p className="text-sm text-mute">
          {texto ? "No hay autos activos con ese nombre." : "Guarda autos con el corazón o búscalos por marca."}
        </p>
      )}

      <ul className="grid gap-2 sm:grid-cols-2">
        {candidatos?.map((auto) => {
          const elegido = ids.includes(auto.id);
          const foto = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_fill,w_160,h_120");
          return (
            <li key={auto.id}>
              <button
                type="button"
                aria-pressed={elegido}
                onClick={() => elegir(auto.id)}
                className={cn(
                  "flex min-h-[64px] w-full items-center gap-3 rounded-xl border bg-card p-2 text-left",
                  elegido ? "border-brand" : "border-line",
                  FOCO
                )}
              >
                <span className="relative flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card-2">
                  {foto ? <Image src={foto} alt="" fill unoptimized className="object-cover" /> : <Car size={20} className="text-mute" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-fg">
                    {auto.marca} {auto.modelo} {auto.anio}
                  </span>
                  <span className="block text-sm text-mute">{formatearPrecio(auto.precio_usd)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand">
                  {elegido ? (
                    <>
                      <Check size={14} aria-hidden="true" /> Elegido
                    </>
                  ) : (
                    "Añadir"
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
