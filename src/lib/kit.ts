import { urlImagen } from "@/lib/utils";

/** Lógica pura del kit de venta, de la tarjeta del enlace y de las etiquetas de un anuncio. */
export type Anuncio = { marca: string; modelo: string; anio: number; precio_usd: number; km: number | null; ciudad: string };

const numero = (n: number) => new Intl.NumberFormat("en-US").format(n);

export function textoAnuncio(a: Anuncio, url: string): string {
  const datos = [`$${numero(a.precio_usd)}`, a.km !== null ? `${numero(a.km)} km` : null, a.ciudad]
    .filter(Boolean)
    .join(" · ");
  return `Vendo ${a.marca} ${a.modelo} ${a.anio}\n${datos}\nFotos y contacto: ${url}`;
}

/** Con el año incluido caben en cuatro líneas de la tarjeta. */
const MAX_NOMBRE_TARJETA = 42;

/**
 * Texto dentro de una capa de Cloudinary. Coma, barra y porcentaje van escapados dos veces: una sola se lee
 * como separador. Los emojis y las variables $(…) hacen que responda 400 y el enlace quede sin imagen.
 */
function textoCapa(texto: string): string {
  const limpio = texto
    .replace(/[\p{C}\u{10000}-\u{10FFFF}]/gu, " ")
    .replace(/\$+(?=\()/g, "")
    .replace(/\s+/g, " ");
  return encodeURIComponent(limpio).replace(/%(2C|2F|25)/g, "%25$1");
}

/**
 * Imagen que muestra WhatsApp al pegar el enlace: JPG de 1200x630 que arma Cloudinary, con solo datos públicos.
 * null si la foto falta o no es nuestra.
 */
export function tarjetaEnlace(
  a: Pick<Anuncio, "marca" | "modelo" | "anio" | "precio_usd"> & { estado: "activo" | "vendido" },
  foto: string | undefined
): string | null {
  const letras = Array.from(`${a.marca} ${a.modelo}`.trim());
  const nombre =
    letras.length > MAX_NOMBRE_TARJETA ? `${letras.slice(0, MAX_NOMBRE_TARJETA).join("").trimEnd()}…` : letras.join("");

  return urlImagen(
    foto,
    [
      "c_fill,g_auto,w_740,h_630",
      "c_pad,g_west,w_1200,h_630,b_rgb:0a0a0b",
      ...(a.estado === "vendido"
        ? ["l_text:Arial_44_bold:%20Vendido%20,co_rgb:0a0a0b,b_white", "fl_layer_apply,g_north_west,x_780,y_60"]
        : []),
      `l_text:Arial_84_bold:${textoCapa(`$${numero(a.precio_usd)}`)},co_white`,
      "c_limit,w_380",
      "fl_layer_apply,g_north_west,x_780,y_150",
      `l_text:Arial_44:${textoCapa(`${nombre} ${a.anio}`)},co_rgb:eaecef,w_380,c_fit`,
      "fl_layer_apply,g_north_west,x_780,y_260",
      "l_text:Arial_64_bold_italic:KARRO,co_rgb:ff6a00",
      "fl_layer_apply,g_south_west,x_778,y_48",
      "f_jpg,q_auto",
    ].join("/")
  );
}

/** Lo que se ahorra frente a la comisión que la persona escribe. null si no es un porcentaje válido. */
export function ahorro(precio: number, comision: string): number | null {
  const pct = Number(comision.trim().replace(",", "."));
  return Number.isFinite(pct) && pct > 0 && pct <= 100 ? Math.round((precio * pct) / 100) : null;
}

const SIETE_DIAS = 7 * 24 * 60 * 60 * 1000;

export function etiquetas(
  a: { created_at: string; cantidad_duenos: string | null },
  ahora: Date = new Date()
): string[] {
  const nuevo = ahora.getTime() - new Date(a.created_at).getTime() < SIETE_DIAS;
  return [nuevo ? "Nuevo" : null, a.cantidad_duenos === "1" ? "Único dueño" : null].filter(
    (e): e is string => e !== null
  );
}
