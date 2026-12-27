import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { BotonCompartir } from "@/components/autos/BotonCompartir";
import { BotonComprar } from "@/components/autos/BotonComprar";
import { BotonReportar } from "@/components/autos/BotonReportar";
import { FavoritoButton } from "@/components/autos/FavoritoButton";
import { DatosNegocio } from "@/components/autos/DatosNegocio";
import { EstadisticasVendedor } from "@/components/autos/EstadisticasVendedor";
import { Galeria } from "@/components/autos/Galeria";
import { InsigniaConcesionario } from "@/components/autos/InsigniaConcesionario";
import { Avatar } from "@/components/perfil/Avatar";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  COMBUSTIBLES,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
  TRANSMISIONES,
} from "@/lib/constants";
import { ANCLA_AUTOS, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { formatearKm, formatearPrecio, urlImagen, urlWhatsApp } from "@/lib/utils";
import { whatsappSchema } from "@/lib/validators";
import { obtenerConcesionario } from "@/lib/vendedores";
import type { Vehiculo } from "@/types/vehiculo";

type Props = { params: Promise<{ id: string }> };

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

/** Etiqueta en español de un valor guardado, o undefined si no se especificó. */
function etiqueta(opciones: readonly { value: unknown; label: string }[], valor: unknown) {
  return opciones.find((o) => o.value === valor)?.label;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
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

export default async function FichaPage({ params }: Props) {
  const auto = await obtenerAuto((await params).id);
  if (!auto) notFound();

  const [concesionario, usuario] = await Promise.all([
    obtenerConcesionario(auto.user_id),
    getUsuario(),
  ]);
  const esDueno = usuario?.id === auto.user_id;
  const nombre = `${auto.marca} ${auto.modelo} ${auto.anio}`;
  const activo = auto.estado === "activo";
  // Un número mal guardado no debe producir un wa.me roto.
  const numero = whatsappSchema.safeParse(auto.whatsapp);
  const fotos = auto.imagenes
    .map((url) => urlImagen(url, "f_auto,q_auto,c_limit,w_1600"))
    .filter((url): url is string => url !== null);

  const especificaciones = [
    ["Año", String(auto.anio)],
    ["Kilometraje", auto.km !== null ? formatearKm(auto.km) : null],
    ["Transmisión", etiqueta(TRANSMISIONES, auto.transmision)],
    ["Combustible", etiqueta(COMBUSTIBLES, auto.combustible)],
    ["Ciudad", auto.ciudad],
    ["Cauchos", etiqueta(ESTADO_CAUCHOS, auto.estado_cauchos)],
    ["Aire acondicionado", etiqueta(AIRE_ACONDICIONADO, auto.aire_acondicionado)],
    ["Dueños anteriores", etiqueta(CANTIDAD_DUENOS, auto.cantidad_duenos)],
    ["Papeles", etiqueta(PAPELES_OPCIONES, auto.papeles)],
    ["Llaves", etiqueta(LLAVES_OPCIONES, auto.llaves)],
    ["Color", auto.color],
    ["Placa", auto.placa_ultimo_digito ? `Termina en ${auto.placa_ultimo_digito}` : null],
  ].filter(([, valor]) => valor);

  // Solo lo que la tabla de arriba no dice ya.
  const destacados = auto.condicion_tags
    .map((tag) => etiqueta(CONDICION_TAGS, tag))
    .filter((texto) => texto !== undefined);

  return (
    <article className="mx-auto w-full max-w-2xl">
      <Galeria fotos={fotos} titulo={nombre} />

      <div className="flex flex-col gap-4 px-4 py-4">
        <div className="flex flex-col gap-1">
          <span className="text-3xl font-bold text-fg">{formatearPrecio(auto.precio_usd)}</span>
          <h1 className="text-lg text-fg">{nombre}</h1>
          {!activo && (
            <span className="self-start rounded-lg border border-bad/40 px-2 py-1 text-xs font-bold text-bad">
              Vendido
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <BotonCompartir titulo={nombre} />
          {activo && (
            <FavoritoButton id={auto.id} nombre={nombre} className="border border-line bg-card" />
          )}
        </div>

        {concesionario && (
          <div className="flex flex-col rounded-xl border border-line bg-card px-3.5 pt-3">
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
              href={`${urlExplorar({ ...SIN_FILTROS, vendedor: auto.user_id })}#${ANCLA_AUTOS}`}
              className="flex min-h-[44px] items-center text-sm font-bold text-brand"
            >
              Ver más autos de este vendedor
            </Link>
          </div>
        )}

        <dl className="divide-y divide-line rounded-xl border border-line bg-card">
          {especificaciones.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-4 px-3.5 py-3 text-sm">
              <dt className="text-mute">{etiqueta}</dt>
              <dd className="min-w-0 text-right font-bold break-words text-fg">{valor}</dd>
            </div>
          ))}
        </dl>

        {destacados.length > 0 && (
          <ul aria-label="Condición" className="flex flex-wrap gap-2">
            {destacados.map((texto) => (
              <li key={texto} className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-bold text-fg">
                {texto}
              </li>
            ))}
          </ul>
        )}

        {auto.descripcion && (
          <p className="text-sm whitespace-pre-line break-words text-fg">{auto.descripcion}</p>
        )}

        {activo && !esDueno && <BotonReportar id={auto.id} />}
      </div>

      {/* sticky y no fixed: al llegar al final queda en su sitio y no tapa el Footer. */}
      {activo && (
        <div className="sticky bottom-(--nav-alto) z-30 border-t border-line bg-ink px-4 py-3">
          {esDueno ? (
            <Link
              href={`/mis-autos/${auto.id}/editar`}
              className="flex min-h-[48px] items-center justify-center rounded-xl border border-line bg-card font-bold text-fg active:bg-card-2"
            >
              Editar publicación
            </Link>
          ) : (
            <BotonComprar
              resumen={`${nombre} · ${formatearPrecio(auto.precio_usd)}`}
              whatsapp={
                numero.success
                  ? urlWhatsApp(numero.data, `Hola, vi tu ${nombre} en KARRO. ¿Sigue disponible?`)
                  : null
              }
            />
          )}
        </div>
      )}
    </article>
  );
}
