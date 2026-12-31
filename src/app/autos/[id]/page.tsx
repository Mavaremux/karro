import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { BotonReportar } from "@/components/autos/BotonReportar";
import { KitVenta } from "@/components/autos/KitVenta";
import { TarjetaVendedor } from "@/components/autos/TarjetaVendedor";
import { VehicleBuyBox } from "@/components/autos/VehicleBuyBox";
import { VehicleGallery } from "@/components/autos/VehicleGallery";
import { VehicleSpecs } from "@/components/autos/VehicleSpecs";
import { ANCLA_AUTOS, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { etiquetas, tarjetaEnlace } from "@/lib/kit";
import { createClient, getUsuario, googleActivo } from "@/lib/supabase/server";
import { cn, FOCO, formatearKm, formatearPrecio, urlImagen } from "@/lib/utils";
import { whatsappSchema } from "@/lib/validators";
import { obtenerConcesionario, obtenerVendedor } from "@/lib/vendedores";
import type { AccionPendiente, VehicleDetail, VehiclePhoto, Vehiculo } from "@/types/vehiculo";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
};

/** Autos activos, propios, o vendidos si se llega con su enlace (012). Nunca trae whatsapp. */
const obtenerAuto = cache(async (id: string): Promise<Omit<Vehiculo, "whatsapp"> | null> => {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select(
      "id, user_id, marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, imagenes, estado, created_at, estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color, placa_ultimo_digito, condicion_tags"
    )
    .eq("id", id)
    .maybeSingle<Omit<Vehiculo, "whatsapp">>();

  if (error) throw new Error(`Ficha: ${error.code} ${error.message}`);
  if (data) return data;

  // RLS no deja leer de la tabla un vendido ajeno: solo esta función, y solo por id.
  const vendido = await supabase.rpc("vehiculo_vendido", { p_id: id }).maybeSingle<Omit<Vehiculo, "whatsapp">>();
  if (vendido.error) {
    // PGRST202: falta ejecutar 012. La ficha sigue como antes.
    if (vendido.error.code === "PGRST202") return null;
    throw new Error(`Ficha vendida: ${vendido.error.code} ${vendido.error.message}`);
  }
  return vendido.data;
});

/** Dominio de producción, también en las vistas previas de Vercel. Fuera de Vercel, el de la petición. */
async function origen(): Promise<string> {
  const produccion = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (produccion) return `https://${produccion}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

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
  const base = await origen();
  const url = `${base}/autos/${auto.id}`;
  // WhatsApp necesita una imagen liviana y con URL absoluta. Sin foto nuestra, la general de KARRO.
  const tarjeta = tarjetaEnlace(auto, auto.imagenes[0]);
  const imagen = {
    url: tarjeta ?? `${base}/opengraph-image.png`,
    width: 1200,
    height: 630,
    type: tarjeta ? "image/jpeg" : "image/png",
    alt: titulo,
  };

  return {
    title: `${titulo} | KARRO`,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descripcion,
      url,
      siteName: "KARRO",
      locale: "es_VE",
      type: "website",
      images: [imagen],
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: descripcion,
      images: [imagen],
    },
  };
}

/** Aparte: sin sesión la base no deja leer esta columna (009). */
async function obtenerWhatsApp(id: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("whatsapp")
    .eq("id", id)
    .maybeSingle<Pick<Vehiculo, "whatsapp">>();
  if (error) console.error("Ficha whatsapp:", error.code, error.message);
  // Un número mal guardado no debe producir un wa.me roto.
  const numero = whatsappSchema.safeParse(data?.whatsapp);
  return numero.success ? numero.data : null;
}

function leerAccion(valor: string | string[] | undefined): AccionPendiente | null {
  return valor === "contactar" || valor === "guardar" ? valor : null;
}

export default async function FichaPage({ params, searchParams }: Props) {
  const auto = await obtenerAuto((await params).id);
  if (!auto) notFound();

  const [concesionario, vendedor, usuario, { accion }] = await Promise.all([
    obtenerConcesionario(auto.user_id),
    obtenerVendedor(auto.user_id),
    getUsuario(),
    searchParams,
  ]);
  // Lo que queda fuera de "resto" no se serializa hacia el navegador.
  const { user_id, imagenes, ...resto } = auto;
  const vehiculo: VehicleDetail = { ...resto, nombre: `${auto.marca} ${auto.modelo} ${auto.anio}` };
  const esDueno = usuario?.id === user_id;
  const numero = usuario ? await obtenerWhatsApp(auto.id) : null;
  const activo = auto.estado === "activo";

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
            foto={fotos[0]?.miniatura ?? null}
            vendedor={{
              concesionario: concesionario && {
                nombre: concesionario.nombre,
                verificado: concesionario.verificado,
              },
              whatsapp: numero,
            }}
            autenticado={usuario !== null}
            esDueno={esDueno}
            etiquetas={activo ? etiquetas(auto) : []}
            google={usuario ? false : await googleActivo()}
            accionPendiente={leerAccion(accion)}
          />
        </aside>

        <div className="flex min-w-0 flex-col lg:col-span-8">
          <VehicleSpecs vehiculo={vehiculo} />

          {activo && esDueno && <KitVenta auto={vehiculo} />}

          <TarjetaVendedor vendedor={vendedor} concesionario={concesionario} />

          {auto.estado === "activo" && !esDueno && <BotonReportar id={auto.id} />}
        </div>
      </div>
    </article>
  );
}
