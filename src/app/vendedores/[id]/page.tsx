import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoCard, type AutoResumen } from "@/components/autos/AutoCard";
import { AvisoCompraSegura } from "@/components/autos/AvisoCompraSegura";
import { DatosNegocio } from "@/components/autos/DatosNegocio";
import { EstadisticasVendedor } from "@/components/autos/EstadisticasVendedor";
import { InsigniaConcesionario } from "@/components/autos/InsigniaConcesionario";
import { Avatar } from "@/components/perfil/Avatar";
import { ANCLA_AUTOS, POR_PAGINA, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";
import { cn, FOCO, mesAnio, TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";
import { nombreVendedor, textoActivos } from "@/lib/vendedor-logica";
import { buscarVendedor, obtenerConcesionario } from "@/lib/vendedores";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vendedor = await buscarVendedor((await params).id);
  if (!vendedor) return { title: "Vendedor no disponible | KARRO" };

  const nombre = nombreVendedor(vendedor, await obtenerConcesionario(vendedor.id));
  const titulo = `${nombre} en KARRO`;
  const descripcion = `${textoActivos(vendedor.activos)}. En KARRO desde ${mesAnio(vendedor.miembro_desde)}.`;
  return {
    title: titulo,
    description: descripcion,
    // Sin images: al compartir se usa la imagen general de KARRO, no la foto de una persona.
    openGraph: { title: titulo, description: descripcion, siteName: "KARRO", locale: "es_VE", type: "website" },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion },
  };
}

async function obtenerAutos(userId: string): Promise<AutoResumen[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("id, user_id, marca, modelo, anio, precio_usd, km, ciudad, imagenes")
    .eq("user_id", userId)
    .eq("estado", "activo")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(POR_PAGINA)
    .returns<AutoResumen[]>();
  if (error) throw new Error(`Autos del vendedor: ${error.code} ${error.message}`);
  return data;
}

export default async function VendedorPage({ params }: Props) {
  const vendedor = await buscarVendedor((await params).id);
  if (!vendedor) notFound();

  const [concesionario, autos] = await Promise.all([obtenerConcesionario(vendedor.id), obtenerAutos(vendedor.id)]);
  const nombre = nombreVendedor(vendedor, concesionario) ?? "Particular";
  const foto = concesionario?.avatar ?? urlImagen(vendedor.avatar_url, TRANSFORMACION_AVATAR);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
      <section aria-labelledby="vendedor-nombre" className="rounded-xl border border-line bg-card p-4">
        <div className="flex items-center gap-4">
          <Avatar foto={foto} inicial={nombre.charAt(0)} className="h-16 w-16 text-2xl" />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <h1 id="vendedor-nombre" className="max-w-full text-xl font-bold break-words text-fg">
              {nombre}
            </h1>
            {vendedor.tipo === "concesionario" ? (
              <InsigniaConcesionario tipo="concesionario" verificado={concesionario?.verificado ?? false} />
            ) : (
              <span className="text-sm text-mute">Vendedor particular</span>
            )}
          </div>
        </div>
        <p className="mt-3 text-sm text-mute">
          En KARRO desde {mesAnio(vendedor.miembro_desde)} · {textoActivos(vendedor.activos)}
        </p>

        {concesionario && (
          <>
            <DatosNegocio negocio={concesionario.negocio} verificado={concesionario.verificado} />
            <div className="mt-4 border-t border-line pt-3">
              <EstadisticasVendedor {...concesionario.estadisticas} />
            </div>
          </>
        )}
        <AvisoCompraSegura className="mt-4 border-t border-line pt-3" />
      </section>

      <section aria-labelledby="vendedor-autos" className="flex flex-col gap-3">
        <h2 id="vendedor-autos" className="text-lg font-bold text-fg">
          Sus autos
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {autos.map((auto) => (
            <AutoCard key={auto.id} auto={auto} concesionario={concesionario ?? undefined} />
          ))}
        </div>
        {vendedor.activos > autos.length && (
          <Link
            href={`${urlExplorar({ ...SIN_FILTROS, vendedor: vendedor.id })}#${ANCLA_AUTOS}`}
            className={cn(
              "flex min-h-[48px] items-center justify-center rounded-xl border border-line bg-card text-sm font-bold text-fg active:bg-card-2",
              FOCO
            )}
          >
            Ver sus {vendedor.activos} autos
          </Link>
        )}
      </section>
    </div>
  );
}
