import Link from "next/link";
import { Avatar } from "@/components/perfil/Avatar";
import { cn, FOCO, mesAnio, TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";
import { nombreVendedor, textoActivos } from "@/lib/vendedor-logica";
import type { Concesionario, Vendedor } from "@/lib/vendedores";
import { AvisoCompraSegura } from "./AvisoCompraSegura";
import { DatosNegocio } from "./DatosNegocio";
import { EstadisticasVendedor } from "./EstadisticasVendedor";
import { InsigniaConcesionario } from "./InsigniaConcesionario";

/** Quién vende: particulares y concesionarios. Solo datos de vistas públicas. */
export function TarjetaVendedor({
  vendedor,
  concesionario,
}: {
  vendedor: Vendedor | null;
  concesionario: Concesionario | null;
}) {
  const nombre = nombreVendedor(vendedor, concesionario);
  if (!nombre) return null;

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
          En KARRO desde {mesAnio(vendedor.miembro_desde)}. {textoActivos(vendedor.activos)}.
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

      {vendedor && (
        <Link
          href={`/vendedores/${vendedor.id}`}
          className={cn("mt-2 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-brand", FOCO)}
        >
          Ver perfil y autos del vendedor
        </Link>
      )}

      <AvisoCompraSegura className="mt-2" />
    </section>
  );
}
