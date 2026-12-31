"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { agregarFavorito, alternarFavorito, useFavoritos } from "@/lib/favoritos";
import { ANCLA_AUTOS } from "@/lib/filtros";
import { cn, FOCO, formatearKm, formatearPrecio } from "@/lib/utils";
import type { AccionPendiente, VehicleDetail, VehicleSeller } from "@/types/vehiculo";
import { BotonCompartir } from "./BotonCompartir";
import { InsigniaConcesionario } from "./InsigniaConcesionario";
import { VehicleAuthModal } from "./VehicleAuthModal";
import { VehicleContactView } from "./VehicleContactView";

interface VehicleBuyBoxProps {
  vehiculo: VehicleDetail;
  /** Miniatura de la portada. */
  foto: string | null;
  vendedor: VehicleSeller;
  autenticado: boolean;
  esDueno: boolean;
  etiquetas: string[];
  /** Google está activo en Supabase. */
  google: boolean;
  /** Lo que la persona iba a hacer antes de iniciar sesión. */
  accionPendiente: AccionPendiente | null;
}

export function VehicleBuyBox({
  vehiculo,
  foto,
  vendedor,
  autenticado,
  esDueno,
  etiquetas,
  google,
  accionPendiente,
}: VehicleBuyBoxProps) {
  const activo = vehiculo.estado === "activo";
  const retomar = autenticado && activo && !esDueno ? accionPendiente : null;
  const [contacto, setContacto] = useState(retomar === "contactar");
  const [acceso, setAcceso] = useState<AccionPendiente | null>(null);
  const guardado = useFavoritos().split(",").includes(vehiculo.id);

  useEffect(() => {
    if (retomar === "guardar") agregarFavorito(vehiculo.id);
    // Sin el parámetro, recargar no repite la acción.
    if (accionPendiente) window.history.replaceState(null, "", window.location.pathname);
  }, [accionPendiente, retomar, vehiculo.id]);

  // Estable: la vista lo usa en su efecto.
  const cerrarContacto = useCallback(() => setContacto(false), []);

  function contactar() {
    if (autenticado) setContacto(true);
    else setAcceso("contactar");
  }

  function guardar() {
    // Quitar un favorito no pide sesión.
    if (autenticado || guardado) alternarFavorito(vehiculo.id);
    else setAcceso("guardar");
  }

  const precio = formatearPrecio(vehiculo.precio_usd);
  const { concesionario } = vendedor;

  const cta = !activo ? null : esDueno ? (
    <Link
      href={`/mis-autos/${vehiculo.id}/editar`}
      className={cn(
        "flex min-h-[48px] w-full items-center justify-center rounded-xl border border-line bg-card-2 px-4 font-bold text-fg hover:border-mute",
        FOCO
      )}
    >
      Editar publicación
    </Link>
  ) : (
    <Button size="lg" aria-haspopup="dialog" onClick={contactar} className={cn("w-full whitespace-nowrap", FOCO)}>
      Contactar y Comprar
    </Button>
  );

  return (
    <>
      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:rounded-xl lg:border lg:border-line lg:bg-card lg:p-5">
        <div>
          <h1 className="text-xl font-bold break-words text-fg">
            {vehiculo.anio} {vehiculo.marca} {vehiculo.modelo}
          </h1>
          <p className="mt-1 text-sm text-mute">
            {[vehiculo.km !== null && formatearKm(vehiculo.km), vehiculo.ciudad].filter(Boolean).join(" · ")}
          </p>
          {etiquetas.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {etiquetas.map((e) => (
                <li key={e} className="rounded-lg border border-brand/25 bg-brand/10 px-2 py-1 text-xs font-bold text-fg">
                  {e}
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-3xl font-bold tracking-tight text-fg tabular-nums">{precio}</p>

        {!activo && (
          <span className="self-start rounded-lg border border-bad/40 px-2 py-1 text-xs font-bold text-bad">
            Vendido
          </span>
        )}

        {/* Quien llega con un enlace viejo necesita saber qué pasó y a dónde seguir. */}
        {!activo && !esDueno && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-mute">Este carro ya se vendió. Hay otros publicados en KARRO.</p>
            <Link
              href={`/#${ANCLA_AUTOS}`}
              className={cn(
                "flex min-h-[48px] items-center justify-center rounded-xl bg-brand px-4 font-bold text-black hover:bg-brand-hover active:bg-brand-hover",
                FOCO
              )}
            >
              Ver carros disponibles
            </Link>
          </div>
        )}

        {concesionario && (
          <a
            href="#vendedor"
            className={cn("flex min-h-[44px] flex-wrap items-center gap-2 rounded-lg text-sm font-bold text-fg", FOCO)}
          >
            <span className="min-w-0 break-words">{concesionario.nombre}</span>
            <InsigniaConcesionario tipo="concesionario" verificado={concesionario.verificado} size="sm" />
          </a>
        )}

        {/* En móvil la acción vive en la barra inferior. */}
        {cta && <div className="hidden lg:block">{cta}</div>}

        <div className={cn("grid gap-2", activo && "grid-cols-2")}>
          {activo && (
            <button
              type="button"
              aria-pressed={guardado}
              onClick={guardar}
              className={cn(
                "flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-card px-3.5 text-sm font-bold text-fg transition-colors hover:bg-card-2 active:bg-card-2",
                FOCO
              )}
            >
              <Heart
                size={18}
                fill={guardado ? "currentColor" : "none"}
                className={guardado ? "text-brand" : undefined}
                aria-hidden="true"
              />
              Guardar
            </button>
          )}
          <BotonCompartir titulo={vehiculo.nombre} className="justify-center" />
        </div>

        {activo && !esDueno && (
          <p className="flex gap-2 text-xs text-mute">
            <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
            <span>
              KARRO te conecta directo con{" "}
              {concesionario?.verificado ? "este concesionario verificado" : "el vendedor"}. Aquí no se cobra ni
              se procesa ningún pago.
            </span>
          </p>
        )}
      </div>

      {/* Sobre la BottomNav: ninguna de las dos se ve desde lg. globals.css le hace sitio en el Footer. */}
      {cta && (
        <div
          data-barra-compra
          className="fixed inset-x-0 bottom-(--nav-alto) z-30 flex items-center justify-between gap-4 border-t border-line bg-ink px-4 py-3 sm:px-6 lg:hidden"
        >
          <span className="text-xl font-bold tracking-tight text-fg tabular-nums">{precio}</span>
          <div className="w-full max-w-[13.5rem]">{cta}</div>
        </div>
      )}

      <VehicleAuthModal
        accion={acceso}
        onCerrar={() => setAcceso(null)}
        vehiculo={vehiculo}
        google={google}
      />
      <VehicleContactView
        abierto={contacto}
        onCerrar={cerrarContacto}
        vehiculo={vehiculo}
        foto={foto}
        whatsapp={vendedor.whatsapp}
      />
    </>
  );
}
