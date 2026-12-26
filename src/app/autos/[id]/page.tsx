import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Store } from "lucide-react";
import { z } from "zod";
import { BotonWhatsApp } from "@/components/autos/BotonWhatsApp";
import { Galeria } from "@/components/autos/Galeria";
import { COMBUSTIBLES, TRANSMISIONES } from "@/lib/constants";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { formatearKm, formatearPrecio, urlImagen, urlWhatsApp } from "@/lib/utils";
import { whatsappSchema } from "@/lib/validators";
import type { Vehiculo } from "@/types/vehiculo";

type Props = { params: Promise<{ id: string }> };

/** Solo devuelve autos activos, o propios del usuario con sesión. */
const obtenerAuto = cache(async (id: string): Promise<Vehiculo | null> => {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select(
      "id, user_id, marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, whatsapp, imagenes, estado, created_at"
    )
    .eq("id", id)
    .maybeSingle<Vehiculo>();

  if (error) throw new Error(`Ficha: ${error.code} ${error.message}`);
  if (!data) return null;
  if (data.estado !== "activo" && (await getUsuario())?.id !== data.user_id) return null;
  return data;
});

/** Nombre comercial si el vendedor es concesionario (vista 002, sin datos privados). */
async function obtenerConcesionario(userId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles_publicos")
    .select("tipo, nombre_comercial")
    .eq("id", userId)
    .maybeSingle<{ tipo: string; nombre_comercial: string | null }>();

  // Sin la vista la ficha funciona igual, solo que sin insignia.
  if (error || data?.tipo !== "concesionario") return null;
  return data.nombre_comercial?.trim() || "Concesionario";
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

  const concesionario = await obtenerConcesionario(auto.user_id);
  const nombre = `${auto.marca} ${auto.modelo} ${auto.anio}`;
  const activo = auto.estado === "activo";
  // Un número mal guardado no debe producir un wa.me roto.
  const numero = whatsappSchema.safeParse(auto.whatsapp);
  const fotos = auto.imagenes
    .map((url) => urlImagen(url, "f_auto,q_auto,c_limit,w_1600"))
    .filter((url): url is string => url !== null);

  const especificaciones = [
    ["Año", String(auto.anio)],
    ["Kilometraje", formatearKm(auto.km)],
    ["Transmisión", TRANSMISIONES.find((t) => t.value === auto.transmision)?.label],
    ["Combustible", COMBUSTIBLES.find((c) => c.value === auto.combustible)?.label],
    ["Ciudad", auto.ciudad],
  ];

  return (
    <article className={`mx-auto w-full max-w-2xl ${activo ? "pb-40" : ""}`}>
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
          {concesionario && (
            <span className="flex items-center gap-1.5 self-start rounded-lg border border-brand/40 px-2 py-1 text-xs font-bold text-brand">
              <Store size={14} aria-hidden="true" />
              {concesionario}
            </span>
          )}
        </div>

        <dl className="divide-y divide-line rounded-xl border border-line bg-card">
          {especificaciones.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-4 px-3.5 py-3 text-sm">
              <dt className="text-mute">{etiqueta}</dt>
              <dd className="text-right font-bold text-fg">{valor ?? "Sin especificar"}</dd>
            </div>
          ))}
        </dl>

        {auto.descripcion && (
          <p className="text-sm whitespace-pre-line break-words text-fg">{auto.descripcion}</p>
        )}
      </div>

      {activo && (
        <div className="fixed inset-x-0 bottom-(--nav-alto) z-40 border-t border-line bg-ink px-4 py-3">
          <div className="mx-auto max-w-2xl">
            {numero.success ? (
              <BotonWhatsApp
                href={urlWhatsApp(numero.data, `Hola, vi tu ${nombre} en KARRO. ¿Sigue disponible?`)}
              />
            ) : (
              <p className="py-3 text-center text-sm text-mute">
                Este vendedor no dejó un número de WhatsApp válido.
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
