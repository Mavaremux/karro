import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { BotonReportar } from "@/components/autos/BotonReportar";
import { DatosNegocio } from "@/components/autos/DatosNegocio";
import { EstadisticasVendedor } from "@/components/autos/EstadisticasVendedor";
import { InsigniaConcesionario } from "@/components/autos/InsigniaConcesionario";
import { VehicleBuyBox } from "@/components/autos/VehicleBuyBox";
import { VehicleGallery } from "@/components/autos/VehicleGallery";
import { VehicleSpecs } from "@/components/autos/VehicleSpecs";
import { Avatar } from "@/components/perfil/Avatar";
import { ANCLA_AUTOS, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { createClient, getUsuario, googleActivo } from "@/lib/supabase/server";
import { cn, FOCO, formatearKm, formatearPrecio, urlImagen } from "@/lib/utils";
import { whatsappSchema } from "@/lib/validators";
import { obtenerConcesionario } from "@/lib/vendedores";
import type { AccionPendiente, VehicleDetail, VehiclePhoto, Vehiculo } from "@/types/vehiculo";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
};

/** Solo devuelve autos activos, o propios del usuario con sesión. */
const obtenerAuto = cache(async (id: string): Promise<Vehiculo | null> => {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select(
      "id, user_id, marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, whatsapp, imagenes, estado, created_at, estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color, placa_ultimo_digito, condicion_tags"
    )
    .eq("id", id)
    .maybeSingle<Vehiculo>();

  if (error) throw new Error(`Ficha: ${error.code} ${error.message}`);
  if (!data) return null;
  if (data.estado !== "activo" && (await getUsuario())?.id !== data.user_id) return null;
  return data;
});

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const auto = await obtenerAuto((await params).id);
  if (!auto) return { title: "Auto no disponible | KARRO" };

  const vendido = auto.estado === "vendido" ? "Vendido: " : "";
  const titulo = `${vendido}${auto.marca} ${auto.modelo} ${auto.anio} · ${formatearPrecio(auto.precio_usd)}`;
  const descripcion = [
    auto.ciudad,
    auto.km !== null ? formatearKm(auto.km) : null,
    auto.descripcion?.slice(0, 120),
  ]
    .filter(Boolean)
    .join(" · ");
  const imagen = urlImagen(auto.imagenes[0], "f_jpg,q_auto,c_fill,w_1200,h_630");

  return {
    title: `${titulo} | KARRO`,
    description: descripcion,
    openGraph: {
      title: titulo,
      description: descripcion,
      siteName: "KARRO",
      locale: "es_VE",
      type: "website",
      images: imagen ? [{ url: imagen, width: 1200, height: 630 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: descripcion,
      images: imagen ? [imagen] : [],
    },
  };
}

function leerAccion(valor: string | string[] | undefined): AccionPendiente | null {
  return valor === "contactar" || valor === "guardar" ? valor : null;
}

export default async function FichaPage({ params, searchParams }: Props) {
  const auto = await obtenerAuto((await params).id);
  if (!auto) notFound();

  const [concesionario, usuario, { accion }] = await Promise.all([
    obtenerConcesionario(auto.user_id),
    getUsuario(),
    searchParams,
  ]);
  // Lo que queda fuera de "resto" no se serializa hacia el navegador.
  const { whatsapp, user_id, imagenes, ...resto } = auto;
  const vehiculo: VehicleDetail = { ...resto, nombre: `${auto.marca} ${auto.modelo} ${auto.anio}` };
  const esDueno = usuario?.id === user_id;
  // Un número mal guardado no debe producir un wa.me roto.
  const numero = whatsappSchema.safeParse(whatsapp);

  const fotos = imagenes.flatMap((url): VehiclePhoto[] => {
    const grande = urlImagen(url, "f_auto,q_auto,c_limit,w_1600");
    const miniatura = urlImagen(url, "f_auto,q_auto,c_fill,w_400,h_300");
    return grande && miniatura ? [{ grande, miniatura }] : [];
  });

  const migas = [
    { texto: "Inicio", href: "/" },
    { texto: "Vehículos", href: `/#${ANCLA_AUTOS}` },
    { texto: auto.marca, href: `${urlExplorar({ ...SIN_FILTROS, marca: auto.marca })}#${ANCLA_AUTOS}` },
  ];

  return (
    <article className="mx-auto w-full max-w-[1360px] px-4 pb-24 sm:px-6 lg:px-8 lg:pb-12">
      <nav aria-label="Ruta de navegación" className="py-1 lg:py-3">
        <ol className="flex items-center text-sm text-mute">
          {migas.map(({ texto, href }) => (
            <li key={texto} className="flex shrink-0 items-center">
              <Link href={href} className={cn("flex min-h-[44px] items-center rounded-lg hover:text-fg", FOCO)}>
                {texto}
              </Link>
              <span aria-hidden="true" className="px-2 text-line">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="min-w-0 truncate text-fg">
            {auto.modelo}
          </li>
        </ol>
      </nav>

      {/* Tres celdas: en móvil la compra queda entre la galería y la ficha; en desktop, a la derecha. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-8">
        <div className="min-w-0 lg:col-span-8">
          <VehicleGallery fotos={fotos} titulo={vehiculo.nombre} />
        </div>

        <aside
          aria-label="Compra"
          className="min-w-0 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1"
        >
          <VehicleBuyBox
            vehiculo={vehiculo}
            vendedor={{
              concesionario: concesionario && {
                nombre: concesionario.nombre,
                verificado: concesionario.verificado,
              },
              whatsapp: usuario && numero.success ? numero.data : null,
            }}
            autenticado={usuario !== null}
            esDueno={esDueno}
            google={usuario ? false : await googleActivo()}
            accionPendiente={leerAccion(accion)}
          />
        </aside>

        <div className="flex min-w-0 flex-col lg:col-span-8">
          <VehicleSpecs vehiculo={vehiculo} />

          {concesionario && (
            <section
              id="vendedor"
              aria-labelledby="vendedor-titulo"
              className="scroll-mt-28 border-t border-line py-8"
            >
              <h2 id="vendedor-titulo" className="mb-4 text-xl font-bold text-fg">
                Vendedor
              </h2>
              <div className="flex items-center gap-3">
                <Avatar
                  foto={concesionario.avatar}
                  inicial={concesionario.nombre.charAt(0)}
                  className="h-12 w-12 text-lg"
                />
                <div className="flex min-w-0 flex-col items-start gap-1">
                  <span className="max-w-full font-bold break-words text-fg">{concesionario.nombre}</span>
                  <InsigniaConcesionario tipo="concesionario" verificado={concesionario.verificado} />
                </div>
              </div>
              <DatosNegocio negocio={concesionario.negocio} verificado={concesionario.verificado} />
              <div className="mt-4 border-t border-line pt-3">
                <EstadisticasVendedor {...concesionario.estadisticas} />
              </div>
              <Link
                href={`${urlExplorar({ ...SIN_FILTROS, vendedor: user_id })}#${ANCLA_AUTOS}`}
                className={cn("mt-2 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-brand", FOCO)}
              >
                Ver más autos de este vendedor
              </Link>
            </section>
          )}

          {auto.estado === "activo" && !esDueno && <BotonReportar id={auto.id} />}
        </div>
      </div>
    </article>
  );
}
