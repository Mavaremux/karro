"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { KarroLogo } from "@/components/ui/KarroLogo";
import { cn } from "@/lib/utils";

/**
 * esperando → reproduciendo → desvaneciendo → cierre.
 * fallback: el video falta o el navegador no lo deja reproducir; el contenido se queda.
 * Con movimiento reducido no se pasa de "esperando", que ya muestra todo.
 */
type Fase = "esperando" | "reproduciendo" | "desvaneciendo" | "cierre" | "fallback";

const MS_HASTA_CIERRE = 950; // el fundido dura 1100: el logo entra sobre su cola
const S_ANTICIPO = 0.75; // el fundido empieza antes del final: no se ve un fotograma congelado
const S_DURACION_MINIMA = 2.5; // con videos más cortos se espera a que termine
const VISIBLE = 0.25;

const FUNDIDO = "duration-[1100ms] ease-(--ease-focus) motion-reduce:transition-none";

interface Props {
  /** movil: encuadre vertical, por debajo de 640px. */
  video: { ancho: string; movil: string };
  /** Contenido inicial. Sus animaciones empiezan de cero en cada repetición. */
  children: React.ReactNode;
  /** El mismo mensaje en texto simple, para lectores de pantalla durante el cierre. */
  resumen: React.ReactNode;
}

export function SecuenciaCine({ video: { ancho, movil }, children, resumen }: Props) {
  const [fase, setFase] = useState<Fase>("esperando");
  const [conImagen, setConImagen] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [vuelta, setVuelta] = useState(0);

  const seccion = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const cierreIniciado = useRef(false);
  const pausadoPorUsuario = useRef(false);
  const fallo = useRef(false);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  const usarFallback = useCallback(() => {
    if (cierreIniciado.current) return;
    fallo.current = true;
    setFase("fallback");
  }, []);

  const reproducir = useCallback((v: HTMLVideoElement) => {
    // React no escribe el atributo muted en el HTML del servidor, y sin él no hay autoplay.
    v.muted = true;
    v.play().catch((error: unknown) => {
      // AbortError: se pausó antes de cargar, por ejemplo al salir de la sección. No es un fallo.
      if (error instanceof DOMException && error.name === "AbortError") return;
      usarFallback();
    });
  }, [usarFallback]);

  useEffect(() => {
    const el = seccion.current;
    const v = video.current;
    if (!el || !v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (cierreIniciado.current || fallo.current) return;
        if (!entrada.isIntersecting) {
          v.pause();
        } else if (entrada.intersectionRatio >= VISIBLE && !pausadoPorUsuario.current) {
          setFase("reproduciendo");
          reproducir(v);
        }
      },
      { threshold: [0, VISIBLE] }
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      clearTimeout(espera.current);
      v.pause();
    };
  }, [reproducir]);

  function iniciarCierre() {
    if (cierreIniciado.current || fallo.current) return;
    cierreIniciado.current = true;
    setFase("desvaneciendo");
    espera.current = setTimeout(() => setFase("cierre"), MS_HASTA_CIERRE);
  }

  function alAvanzar(v: HTMLVideoElement) {
    if (v.duration > S_DURACION_MINIMA && v.duration - v.currentTime <= S_ANTICIPO) iniciarCierre();
  }

  function alPulsar() {
    const v = video.current;
    if (!v || fase === "desvaneciendo") return;
    if (fase === "cierre") {
      v.currentTime = 0;
      cierreIniciado.current = false;
      pausadoPorUsuario.current = false;
      setVuelta((n) => n + 1);
      setFase("reproduciendo");
      reproducir(v);
    } else if (v.paused) {
      pausadoPorUsuario.current = false;
      reproducir(v);
    } else {
      pausadoPorUsuario.current = true;
      v.pause();
    }
  }

  const saliendo = fase === "desvaneciendo" || fase === "cierre";
  const conControl = fase === "reproduciendo" || saliendo;
  const Icono = fase === "cierre" ? RotateCcw : pausado ? Play : Pause;

  return (
    <section
      ref={seccion}
      className="relative isolate grid min-h-[460px] overflow-hidden border-y border-white/10 bg-ink sm:min-h-[440px] lg:min-h-[500px]"
    >
      <video
        ref={video}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setConImagen(true)}
        onPlay={() => setPausado(false)}
        onPause={() => setPausado(true)}
        onTimeUpdate={(e) => alAvanzar(e.currentTarget)}
        onEnded={iniciarCierre}
        className={cn(
          "pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-[50%_60%] brightness-[1.35] contrast-[1.05] saturate-[0.6] sm:object-[85%_60%] transition-opacity",
          FUNDIDO,
          fase === "reproduciendo" && conImagen ? "opacity-100" : "opacity-0"
        )}
      >
        <source src={movil} type="video/mp4" media="(width < 40rem)" />
        {/* Con <source>, el fallo de carga se avisa en la última, no en el <video>. */}
        <source src={ancho} type="video/mp4" onError={usarFallback} />
      </video>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/55 to-ink"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.55)_0%,rgba(10,10,11,0.18)_60%,rgba(10,10,11,0.8)_100%)]"
      />

      {/* No se desmonta al salir: sostiene la altura de la sección. */}
      <div
        key={vuelta}
        aria-hidden={saliendo || undefined}
        className={cn(
          "mx-auto flex w-full max-w-5xl flex-col justify-center px-4 pt-12 pb-20 transition-[opacity,transform]",
          FUNDIDO,
          saliendo && "pointer-events-none translate-y-[-8px] scale-[0.985] opacity-0 select-none"
        )}
      >
        {children}
      </div>

      {saliendo && <div className="sr-only">{resumen}</div>}

      {fase === "cierre" && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4">
          <div aria-hidden="true" className="karro-finale-glow absolute aspect-square w-[min(44rem,120%)]" />
          <KarroLogo decorative className="karro-finale-logo relative h-10 w-auto sm:h-14 md:h-16" />
          <p className="karro-finale-tagline karro-display relative -mx-3 mt-3 -mb-2 px-3 py-2 pr-[0.18em] text-[clamp(1.75rem,5.2vw,3.4rem)] whitespace-nowrap text-[#F5F5F7] sm:mt-4">
            COMPRA CON <span className="text-brand">KARRO</span>
          </p>
        </div>
      )}

      {/* Un solo botón para todo: al cambiar de función no se pierde el foco del teclado. */}
      {conControl && (
        <button
          type="button"
          aria-label={
            fase === "cierre" ? "Volver a ver la sección" : pausado ? "Reproducir video" : "Pausar video"
          }
          aria-disabled={fase === "desvaneciendo" || undefined}
          onClick={alPulsar}
          className={cn(
            "absolute right-4 bottom-4 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 text-sm font-semibold text-fg backdrop-blur-md transition-opacity duration-300 hover:bg-white/[0.08]",
            fase === "desvaneciendo" && "pointer-events-none opacity-0"
          )}
        >
          <Icono size={18} aria-hidden="true" />
          {fase === "cierre" && <span className="hidden min-[360px]:inline">Ver de nuevo</span>}
        </button>
      )}
    </section>
  );
}
