import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/perfil/Avatar";
import { ANCLA_AUTOS, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { cn, FOCO, mesAnio, TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";
import type { Concesionario, Vendedor } from "@/lib/vendedores";
import { DatosNegocio } from "./DatosNegocio";
import { EstadisticasVendedor } from "./EstadisticasVendedor";
import { InsigniaConcesionario } from "./InsigniaConcesionario";

/** Quién vende: particulares y concesionarios. Solo datos de vistas públicas. */
export function TarjetaVendedor({
  userId,
  vendedor,
  concesionario,
}: {
  userId: string;
  vendedor: Vendedor | null;
  concesionario: Concesionario | null;
}) {
  if (!vendedor && !concesionario) return null;

  const nombre = concesionario?.nombre ?? vendedor?.nombre ?? "Particular";
  const foto = concesionario?.avatar ?? urlImagen(vendedor?.avatar_url ?? null, TRANSFORMACION_AVATAR);

  return (
    <section id="vendedor" aria-labelledby="vendedor-titulo" className="scroll-mt-28 border-t border-line py-8">
      <h2 id="vendedor-titulo" className="mb-4 text-xl font-bold text-fg">
        Vendedor
      </h2>
      <div className="flex items-center gap-3">
        <Avatar foto={foto} inicial={nombre.charAt(0)} className="h-12 w-12 text-lg" />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <span className="max-w-full font-bold break-words text-fg">{nombre}</span>
          {concesionario ? (
            <InsigniaConcesionario tipo="concesionario" verificado={concesionario.verificado} />
          ) : (
            <span className="text-xs text-mute">Vendedor particular</span>
          )}
        </div>
      </div>

      {vendedor && (
        <p className="mt-3 text-sm text-mute">
          En KARRO desde {mesAnio(vendedor.miembro_desde)}. {vendedor.activos}{" "}
          {vendedor.activos === 1 ? "auto activo" : "autos activos"}.
        </p>
      )}

      {concesionario && (
        <>
          <DatosNegocio negocio={concesionario.negocio} verificado={concesionario.verificado} />
          <div className="mt-4 border-t border-line pt-3">
            <EstadisticasVendedor {...concesionario.estadisticas} />
          </div>
        </>
      )}

      {vendedor && vendedor.activos > 0 && (
        <Link
          href={`${urlExplorar({ ...SIN_FILTROS, vendedor: userId })}#${ANCLA_AUTOS}`}
          className={cn("mt-2 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-brand", FOCO)}
        >
          Ver los autos de este vendedor
        </Link>
      )}

      <p className="mt-2 flex gap-2 text-xs text-mute">
        <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
        <span>Revisa el carro y sus papeles en persona antes de pagar. No envíes anticipos.</span>
      </p>
    </section>
  );
}
