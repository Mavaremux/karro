"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { Car, Plus, Share2, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { guardarSeleccion, leerSeleccion } from "@/lib/comparar";
import { alternarSeleccion, MAX_COMPARAR, nombresUnicos } from "@/lib/comparar-logica";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import { Cierre } from "./Cierre";
import { Diferencias } from "./Diferencias";
import { HojaElegir } from "./HojaElegir";
import type { AutoRanura, AutoVista } from "./vista";

/**
 * Ranuras, encabezado pegajoso y filas usan la misma rejilla, así cada columna es siempre un auto.
 * Con dos, la tercera ranura es estrecha para no quitarles ancho.
 */
const REJILLA_DOS = "grid-cols-2";
const REJILLA_DOS_Y_ANADIR = "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.75rem] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem]";
const REJILLA_TRES = "grid-cols-3";

const CURVA = "cubic-bezier(0.22, 1, 0.36, 1)";
const SALIDA_MS = 180;
const ACOMODO_MS = 280;

const sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Accion = { quitar: string } | { anadir: AutoRanura };

function aplicar(autos: AutoVista[], accion: Accion): AutoVista[] {
  if ("quitar" in accion) return autos.filter((a) => a.id !== accion.quitar);
  return autos.some((a) => a.id === accion.anadir.id) ? autos : [...autos, { ...accion.anadir, detalle: null }];
}

export function Comparador({ autos: delServidor, faltan }: { autos: AutoVista[]; faltan: boolean }) {
  const router = useRouter();
  const [autos, cambiar] = useOptimistic(delServidor, aplicar);
  const [pendiente, iniciar] = useTransition();
  const [eligiendo, setEligiendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const [compacto, setCompacto] = useState(false);

  const raiz = useRef<HTMLDivElement>(null);
  const ranuras = useRef<HTMLUListElement>(null);
  /** Posiciones previas al cambio, para acomodar sin salto. */
  const previas = useRef<Map<string, DOMRect> | null>(null);
  const enfocar = useRef<string | null>(null);
  /** La última selección pedida: dos toques seguidos no parten de una vieja. */
  const seleccion = useRef<string[]>([]);
  /** Ranuras que aún están saliendo: su cambio está pedido pero no aplicado. */
  const saliendo = useRef(0);

  const clave = autos.map((a) => a.id).join(",");
  const nombres = nombresUnicos(autos);
  const rejilla = autos.length < 2 ? REJILLA_DOS : autos.length === 2 ? REJILLA_DOS_Y_ANADIR : REJILLA_TRES;
  const vacias = autos.length === 0 ? 2 : autos.length < MAX_COMPARAR ? 1 : 0;

  useEffect(() => {
    if (!pendiente && saliendo.current === 0) seleccion.current = clave ? clave.split(",") : [];
  }, [clave, pendiente]);

  // Llegar sin ids (barra inferior) recupera la última selección; con ids, se recuerdan.
  const claveServidor = delServidor.map((a) => a.id).join(",");
  useEffect(() => {
    if (claveServidor) return guardarSeleccion(claveServidor.split(","));
    // Un enlace sin ningún auto disponible no se recuerda: el aviso saldría en cada visita.
    if (new URLSearchParams(window.location.search).has("ids")) return guardarSeleccion([]);
    const guardados = leerSeleccion();
    if (guardados.length) router.replace(`/comparar?ids=${guardados.join(",")}`, { scroll: false });
  }, [claveServidor, router]);

  // Cada pieza parte de donde estaba. La escala es uniforme: ni fotos ni textos se deforman.
  useLayoutEffect(() => {
    const antes = previas.current;
    previas.current = null;
    if (antes && !sinMovimiento()) {
      raiz.current?.querySelectorAll<HTMLElement>("[data-pieza]").forEach((el) => {
        const de = antes.get(el.dataset.pieza!);
        if (!de) return;
        const a = el.getBoundingClientRect();
        const escala = el.dataset.pieza === "filas" || el.dataset.pieza === "anadir" ? 1 : de.width / a.width;
        const [x, y] = [de.left - a.left, de.top - a.top];
        if (Math.abs(x) < 1 && Math.abs(y) < 1 && Math.abs(escala - 1) < 0.01) return;
        el.animate(
          [{ transform: `translate(${x}px, ${y}px) scale(${escala})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }],
          { duration: ACOMODO_MS, easing: CURVA }
        );
      });
    }
  }, [clave]);

  // Después de que Modal cierre el diálogo: al cerrarse, el navegador mueve el foco por su cuenta.
  useEffect(() => {
    if (enfocar.current) {
      raiz.current?.querySelector<HTMLElement>(`[data-foco="${enfocar.current}"]`)?.focus({ preventScroll: true });
      enfocar.current = null;
    }
  }, [clave]);

  // Con las ranuras fuera de la vista, sus nombres y precios siguen arriba.
  useEffect(() => {
    const lista = ranuras.current;
    if (!lista) return;
    const observador = new IntersectionObserver(
      ([e]) => setCompacto(!e.isIntersecting && e.boundingClientRect.top < 0),
      { rootMargin: "-56px 0px 0px 0px" }
    );
    observador.observe(lista);
    return () => observador.disconnect();
  }, []);

  function aplicarCambio(ids: string[], accion: Accion) {
    guardarSeleccion(ids);
    previas.current = new Map(
      [...(raiz.current?.querySelectorAll<HTMLElement>("[data-pieza]") ?? [])].map((el) => [el.dataset.pieza!, el.getBoundingClientRect()])
    );
    iniciar(() => {
      cambiar(accion);
      router.replace(`/comparar?ids=${ids.join(",")}`, { scroll: false });
    });
  }

  function anadir(auto: AutoRanura) {
    setEligiendo(false);
    const { ids, lleno } = alternarSeleccion(seleccion.current, auto.id);
    if (lleno) return setAviso(`Ya tienes ${MAX_COMPARAR}. Quita uno para añadir otro.`);
    seleccion.current = ids;
    enfocar.current = auto.id;
    setAviso(`${auto.marca} ${auto.modelo} añadido`);
    aplicarCambio(ids, { anadir: auto });
  }

  async function quitar(id: string, nombre: string) {
    if (!seleccion.current.includes(id)) return;
    seleccion.current = seleccion.current.filter((i) => i !== id);
    const ranura = ranuras.current?.querySelector<HTMLElement>(`[data-pieza="${id}"]`);
    saliendo.current++;
    if (ranura && !sinMovimiento())
      await ranura
        .animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }], {
          duration: SALIDA_MS,
          easing: CURVA,
          fill: "forwards",
        })
        .finished.catch(() => {});
    saliendo.current--;
    enfocar.current = "anadir";
    setAviso(`${nombre} quitado`);
    aplicarCambio(seleccion.current, { quitar: id });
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

  const copiado = aviso === "Enlace copiado" || aviso === "No se pudo compartir";
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setAviso(""), 2500);
    return () => clearTimeout(t);
  }, [copiado]);

  return (
    <div ref={raiz} className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-4 lg:py-6">
      <div className="flex min-h-[44px] items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-xl font-bold text-fg">
          Comparar
          <span className="rounded-lg border border-brand/40 px-2 py-0.5 text-xs text-brand">Beta</span>
        </h1>
        {autos.length >= 2 && (
          <button
            type="button"
            onClick={compartir}
            className={cn("comparar-toque flex min-h-[44px] items-center gap-2 rounded-xl border border-line px-3.5 text-sm font-bold text-fg hover:bg-card-2", FOCO)}
          >
            <Share2 size={18} aria-hidden="true" />
            {copiado ? aviso : "Compartir"}
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {aviso}
      </p>

      {faltan && <p className="text-sm text-mute">Algún carro de este enlace ya se vendió o fue eliminado.</p>}

      {/* Sin alto propio: aparece sobre las filas sin moverlas. Repite las ranuras, por eso se oculta a lectores. */}
      {autos.length >= 2 && (
        <div aria-hidden="true" className="pointer-events-none sticky top-14 z-30 -mb-4 h-0">
          <ul
            data-visible={compacto || undefined}
            className={cn("comparar-compacto -mx-4 grid gap-3 border-b border-line bg-ink px-4 py-2", rejilla)}
          >
            {autos.map((a, i) => (
              <li key={a.id} className="flex min-w-0 items-center gap-2">
                <span className="relative hidden h-8 w-11 shrink-0 overflow-hidden rounded-md bg-card-2 sm:block">
                  {a.foto && <Image src={a.foto} alt="" fill unoptimized className="object-cover" />}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-xs text-mute">{nombres[i]}</span>
                  <span className="block text-sm font-bold whitespace-nowrap text-fg tabular-nums">{formatearPrecio(a.precio_usd)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul ref={ranuras} aria-label={`Autos elegidos: ${autos.length} de ${MAX_COMPARAR}`} className={cn("grid gap-3", rejilla)}>
        {autos.map((a, i) => (
          <li key={a.id} data-pieza={a.id} className="relative min-w-0">
            <Link
              href={`/autos/${a.id}`}
              data-foco={a.id}
              className={cn("comparar-toque flex h-full flex-col rounded-xl", FOCO)}
            >
              <span className="comparar-foto relative flex aspect-[4/3] max-h-[180px] w-full items-center justify-center overflow-hidden rounded-xl bg-card-2">
                {a.foto ? (
                  <Image src={a.foto} alt="" fill unoptimized className="object-cover" />
                ) : (
                  <Car size={24} className="text-mute" aria-hidden="true" />
                )}
              </span>
              <span className="mt-2 line-clamp-2 text-sm leading-snug text-ellipsis text-fg">{nombres[i]}</span>
              <span className="mt-auto pt-0.5 text-base font-bold text-fg tabular-nums sm:text-lg">{formatearPrecio(a.precio_usd)}</span>
            </Link>
            <button
              type="button"
              aria-label={`Quitar ${nombres[i]}`}
              onClick={() => quitar(a.id, nombres[i])}
              className={cn("comparar-toque absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-xl", FOCO)}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-fg">
                <X size={16} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
        {Array.from({ length: vacias }, (_, i) => (
          <li key={`vacia-${i}`} data-pieza={i === 0 ? "anadir" : undefined} className="min-w-0">
            <button
              type="button"
              aria-haspopup="dialog"
              data-foco={i === 0 ? "anadir" : undefined}
              onClick={() => setEligiendo(true)}
              className={cn(
                "comparar-toque flex max-h-[180px] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-mute/50 text-sm font-bold text-fg hover:border-fg hover:bg-card",
                // La estrecha mide de alto lo mismo que las fotos de al lado.
                autos.length === 2 ? "h-[calc((min(100vw,960px)-2rem-2.75rem-1.5rem)*3/8)] sm:h-[180px]" : "aspect-[4/3]",
                FOCO
              )}
            >
              <Plus size={22} className="text-brand" aria-hidden="true" />
              <span className={autos.length === 2 ? "sr-only sm:not-sr-only" : undefined}>Añadir carro</span>
            </button>
          </li>
        ))}
      </ul>

      {autos.length === 0 && (
        <p className="text-sm text-mute">Elige dos carros y te mostramos en qué se diferencian.</p>
      )}

      {autos.length >= 2 && (
        <div data-pieza="filas" aria-busy={pendiente} className="mt-2 flex flex-col gap-8">
          <Diferencias autos={autos} rejilla={rejilla} />
          <Cierre autos={autos} nombres={nombres} rejilla={rejilla} />
        </div>
      )}

      <Modal abierto={eligiendo} onCerrar={() => setEligiendo(false)} titulo="Añadir carro">
        <HojaElegir elegidos={autos.map((a) => a.id)} onElegir={anadir} />
      </Modal>
    </div>
  );
}
