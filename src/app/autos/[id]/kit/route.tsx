import { ImageResponse } from "next/og";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { formatearKm, formatearPrecio, urlImagen } from "@/lib/utils";
import type { Vehiculo } from "@/types/vehiculo";

const FORMATOS = {
  historia: { width: 1080, height: 1920, foto: 1200 },
  post: { width: 1080, height: 1350, foto: 780 },
} as const;

const Formato = z.enum(["historia", "post"]).catch("historia");

type Auto = Pick<Vehiculo, "marca" | "modelo" | "anio" | "precio_usd" | "km" | "ciudad" | "imagenes">;

/** La foto se incrusta: si falla la descarga, la imagen sale sin foto en vez de salir vacía. */
async function incrustar(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok || r.headers.get("content-type") !== "image/jpeg") return null;
    return `data:image/jpeg;base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

/** Imagen para publicar en redes. Solo anuncios activos y columnas públicas. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("No encontrado", { status: 404 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("marca, modelo, anio, precio_usd, km, ciudad, imagenes")
    .eq("id", id)
    .eq("estado", "activo")
    .maybeSingle<Auto>();

  if (error) {
    console.error("Kit:", error.code, error.message);
    return new Response("No se pudo crear la imagen", { status: 500 });
  }
  if (!data) return new Response("No encontrado", { status: 404 });

  const url = new URL(request.url);
  const formato = Formato.parse(url.searchParams.get("formato"));
  const { width, height, foto } = FORMATOS[formato];
  // El generador de imágenes no lee WebP ni AVIF: se pide JPG.
  const portada = await incrustar(urlImagen(data.imagenes[0], `f_jpg,q_auto,c_fill,g_auto,w_${width},h_${foto}`));
  const nombre = `${data.marca} ${data.modelo} ${data.anio}`;
  const detalle = [data.km !== null ? formatearKm(data.km) : null, data.ciudad].filter(Boolean).join("  ·  ");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0a0a0b", color: "#fff" }}>
        <div style={{ width, height: foto, display: "flex", background: "#18181b" }}>
          {portada && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img src={portada} width={width} height={foto} style={{ objectFit: "cover" }} />
          )}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 32, padding: 64 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 120 }}>{formatearPrecio(data.precio_usd)}</div>
            {/* Un nombre largo se achica y se corta en dos líneas: no empuja la marca fuera de la imagen. */}
            <div style={{ display: "block", lineClamp: 2, fontSize: nombre.length > 32 ? 44 : 56, marginTop: 8 }}>{nombre}</div>
            <div style={{ display: "flex", fontSize: 40, marginTop: 16, color: "#a1a1aa" }}>{detalle}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 40 }}>
            <div style={{ display: "flex", color: "#ff6a00", fontSize: 56 }}>KARRO</div>
            <div style={{ display: "flex", color: "#a1a1aa" }}>{url.host}</div>
          </div>
        </div>
      </div>
    ),
    // Por defecto ImageResponse se cachea un año; el precio puede cambiar.
    { width, height, headers: { "Cache-Control": "no-store" } }
  );
}
