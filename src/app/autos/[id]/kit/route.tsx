import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { z } from "zod";
import { KAR, MATRIZ_RUEDA, RO, RUEDA, VISTA_LOGO } from "@/components/ui/KarroLogo";
import { columnasHistoria, nombreCorto, tamanoPrecio } from "@/lib/kit";
import { createClient } from "@/lib/supabase/server";
import { formatearPrecio, urlImagen } from "@/lib/utils";
import type { Vehiculo } from "@/types/vehiculo";

const MARGEN = 72;
const ANCHO = 1080 - MARGEN * 2;
const FOTO_ALTO = 702;
const BLANCO = "#F4F4F5";
const GRIS = "#8A8F98";

/** Medidas en píxeles. base: línea base del texto; centro: mitad de su línea. */
const FORMATOS = {
  historia: {
    height: 1920,
    titulo: { base: 390, cuerpo: 116 },
    nombre: { centro: 452, cuerpo: 44 },
    foto: 548,
    precio: { base: 1435, cuerpo: 132 },
    linea: 1494,
    etiqueta: { centro: 1564, cuerpo: 28 },
    valor: { centro: 1618, cuerpo: 36 },
    columnas: [72, 350, 598],
    logo: { arriba: 1750, ancho: 300 },
  },
  post: {
    height: 1350,
    titulo: { base: 116, cuerpo: 72 },
    nombre: { centro: 162, cuerpo: 36 },
    foto: 208,
    precio: { base: 1030, cuerpo: 96 },
    linea: 1070,
    etiqueta: { centro: 1116, cuerpo: 26 },
    valor: { centro: 1160, cuerpo: 32 },
    columnas: [72, 350, 598],
    logo: { arriba: 1232, ancho: 220 },
  },
} as const;

const Formato = z.enum(["historia", "post"]).catch("historia");

type Auto = Pick<Vehiculo, "marca" | "modelo" | "anio" | "precio_usd" | "km" | "transmision" | "ciudad" | "imagenes">;

// Una foto vertical entra completa sobre gris; una horizontal llena el marco sin perder el carro de vista.
const TRANSFORMACION_FOTO = [
  "if_ar_lt_1:1",
  `c_pad,w_${ANCHO},h_${FOTO_ALTO},b_rgb:141416`,
  "if_else",
  `c_fill,g_auto,w_${ANCHO},h_${FOTO_ALTO}`,
  "if_end",
  // El generador de imágenes no lee WebP ni AVIF: se pide JPG.
  "f_jpg,q_auto:good",
].join("/");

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

/** La baja scripts/fuentes.mjs antes de compilar. */
const leerFuente = (peso: "Regular" | "Medium") => readFile(join(process.cwd(), "fuentes", `Satoshi-${peso}.otf`));

/** Dónde cae la línea base de Satoshi con interlineado 1: (1 - (1.01 + 0.24)) / 2 + 1.01. */
const LINEA_BASE = 0.885;
/** La mitad visual de una mayúscula queda algo por debajo del centro de su caja. */
const MITAD = 0.56;

const linea = (arriba: number, cuerpo: number, color: string) =>
  ({
    position: "absolute",
    left: MARGEN,
    top: arriba,
    display: "flex",
    fontSize: cuerpo,
    lineHeight: 1,
    color,
    whiteSpace: "nowrap",
  }) as const;

/** Imagen para publicar en redes. Solo anuncios activos y columnas públicas. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("No encontrado", { status: 404 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("marca, modelo, anio, precio_usd, km, transmision, ciudad, imagenes")
    .eq("id", id)
    .eq("estado", "activo")
    .maybeSingle<Auto>();

  if (error) {
    console.error("Kit:", error.code, error.message);
    return new Response("No se pudo crear la imagen", { status: 500 });
  }
  if (!data) return new Response("No encontrado", { status: 404 });

  const f = FORMATOS[Formato.parse(new URL(request.url).searchParams.get("formato"))];
  const [foto, regular, medium] = await Promise.all([
    incrustar(urlImagen(data.imagenes[0], TRANSFORMACION_FOTO)),
    leerFuente("Regular"),
    leerFuente("Medium"),
  ]);
  const precio = tamanoPrecio(data.precio_usd, f.precio.cuerpo, ANCHO);
  const [, , vistaAncho, vistaAlto] = VISTA_LOGO.split(" ").map(Number);

  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: "#0A0A0B", fontFamily: "Satoshi", fontWeight: 400 }}>
        <div
          style={{
            ...linea(f.titulo.base - f.titulo.cuerpo * LINEA_BASE, f.titulo.cuerpo, BLANCO),
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Se vende
        </div>
        <div style={linea(f.nombre.centro - f.nombre.cuerpo * MITAD, f.nombre.cuerpo, GRIS)}>
          {nombreCorto(data, ANCHO / f.nombre.cuerpo)}
        </div>

        <div
          style={{ position: "absolute", left: MARGEN, top: f.foto, width: ANCHO, height: FOTO_ALTO, display: "flex", borderRadius: 18, overflow: "hidden", background: "#141416" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {foto && <img src={foto} width={ANCHO} height={FOTO_ALTO} />}
        </div>
        <div
          style={{ position: "absolute", left: MARGEN, top: f.foto, width: ANCHO, height: FOTO_ALTO, borderRadius: 18, border: "1px solid rgba(255,255,255,0.08)" }}
        />

        <div style={{ ...linea(f.precio.base - precio * LINEA_BASE, precio, BLANCO), fontWeight: 500, letterSpacing: "-0.02em" }}>
          {formatearPrecio(data.precio_usd)}
        </div>
        <div style={{ position: "absolute", left: MARGEN, top: f.linea, width: ANCHO, height: 1, background: "rgba(255,255,255,0.1)" }} />

        {columnasHistoria(data).flatMap(({ etiqueta, valor }, i) => [
          <div key={etiqueta} style={{ ...linea(f.etiqueta.centro - f.etiqueta.cuerpo * MITAD, f.etiqueta.cuerpo, GRIS), left: f.columnas[i] }}>
            {etiqueta}
          </div>,
          <div key={`${etiqueta}-valor`} style={{ ...linea(f.valor.centro - f.valor.cuerpo * MITAD, f.valor.cuerpo, BLANCO), left: f.columnas[i] }}>
            {valor}
          </div>,
        ])}

        <svg
          viewBox={VISTA_LOGO}
          width={f.logo.ancho}
          height={(f.logo.ancho * vistaAlto) / vistaAncho}
          style={{ position: "absolute", left: MARGEN, top: f.logo.arriba }}
        >
          <path fill="#FFFFFF" d={KAR} />
          <path fill="#FF6A00" d={RO} />
          <path fill="#FF6A00" fillRule="evenodd" transform={MATRIZ_RUEDA} d={RUEDA} />
        </svg>
      </div>
    ),
    {
      width: 1080,
      height: f.height,
      fonts: [
        { name: "Satoshi", data: regular, weight: 400, style: "normal" },
        { name: "Satoshi", data: medium, weight: 500, style: "normal" },
      ],
      // Por defecto ImageResponse se cachea un año; el precio puede cambiar.
      headers: { "Cache-Control": "no-store" },
    }
  );
}
