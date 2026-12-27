import { MapPin } from "lucide-react";
import { EXPERIENCIA, MODALIDADES } from "@/lib/constants";
import type { Concesionario } from "@/lib/vendedores";

/** Quién vende y dónde, en la ficha. Dice siempre qué revisó KARRO y qué no. */
export function DatosNegocio({ negocio, verificado }: Pick<Concesionario, "negocio" | "verificado">) {
  const filas = negocio
    ? [
        ["Ciudad", negocio.ciudad],
        ["Modalidad", MODALIDADES.find((o) => o.value === negocio.modalidad)?.label],
        ["Zona", negocio.zona],
        ["Experiencia", EXPERIENCIA.find((o) => o.value === negocio.experiencia)?.label],
        ["Dirección", negocio.direccion],
      ].filter(([, valor]) => valor)
    : [];

  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-line pt-3">
      {filas.length > 0 && (
        <dl className="flex flex-col gap-2">
          {filas.map(([nombre, valor]) => (
            <div key={nombre} className="flex justify-between gap-4 text-sm">
              <dt className="text-mute">{nombre}</dt>
              <dd className="min-w-0 text-right font-bold break-words text-fg">{valor}</dd>
            </div>
          ))}
        </dl>
      )}
      {negocio?.mapa_url && (
        <a
          href={negocio.mapa_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2"
        >
          <MapPin size={16} aria-hidden="true" />
          Ver en Google Maps
        </a>
      )}
      <p className="text-xs text-mute">
        {verificado
          ? "KARRO revisó el nombre comercial y el RIF. Los demás datos los declara el vendedor."
          : "Datos declarados por el vendedor. KARRO no los ha verificado."}
      </p>
    </div>
  );
}
