import type { Metadata } from "next";
import { PaginaTexto } from "@/components/layout/PaginaTexto";

export const metadata: Metadata = {
  title: "Privacidad | KARRO",
  description: "Qué datos guarda KARRO, cuáles son públicos y cómo borrarlos.",
};

const SECCIONES = [
  {
    titulo: "Qué guardamos",
    parrafos: [
      "Si creas una cuenta: tu correo y, si los agregas, tu nombre, descripción y fotos de perfil. La contraseña la gestiona nuestro proveedor de acceso y nosotros no podemos verla.",
      "Si publicas: los datos del vehículo, sus fotos y el WhatsApp de contacto.",
      "Si solicitas una cuenta de concesionario: los datos del negocio (nombre, ciudad, modalidad, experiencia y dirección o zona), el RIF, su Instagram o web, y el nombre, cargo y WhatsApp del responsable. Los guardamos aunque la solicitud se rechace, para que puedas corregirla. No pedimos fotos de documentos.",
      "Si reportas un anuncio: el motivo y el detalle que escribas. No guardamos quién lo envió.",
    ],
  },
  {
    titulo: "Qué es público",
    parrafos: [
      "Todo lo que pones en un anuncio activo lo puede ver cualquiera. El número de WhatsApp solo lo ven las personas que inician sesión. Si no quieres mostrar tu número personal, usa otro para vender.",
      "Mientras tengas un anuncio activo también son públicos tu nombre público, tu foto de perfil, el mes en que creaste la cuenta y cuántos autos tienes activos.",
      "Tu correo no aparece en tus anuncios. En las cuentas de concesionario aprobadas también son públicos el nombre, la descripción y las imágenes del perfil, además de los datos del negocio y cuántos autos ha publicado y vendido. El RIF, el Instagram o web y los datos del responsable no se publican: solo los usamos para revisar la solicitud, y mientras no se apruebe nada de ella es público.",
    ],
  },
  {
    titulo: "Fotos",
    parrafos: [
      "Antes de subir una foto la comprimimos en tu teléfono y le quitamos los datos ocultos, como la ubicación donde se tomó.",
    ],
  },
  {
    titulo: "Quién procesa los datos",
    parrafos: [
      "Usamos Supabase para las cuentas y los anuncios, Cloudinary para las fotos y Vercel para alojar el sitio. Tu nombre, forma de pago, ciudad y disponibilidad al contactar a un vendedor solo redactan el mensaje en tu navegador: no los guardamos. Al tocar el botón de WhatsApp sales de KARRO y aplican las reglas de WhatsApp.",
    ],
  },
  {
    titulo: "En tu navegador",
    parrafos: [
      "Usamos cookies para mantener tu sesión abierta. Tus favoritos se guardan solo en tu navegador.",
    ],
  },
  {
    titulo: "Cómo borrar",
    parrafos: [
      "Puedes editar o eliminar tus anuncios desde “Mis autos” y cambiar tu perfil cuando quieras. Las fotos de un anuncio eliminado dejan de mostrarse, pero pueden permanecer un tiempo en el servicio de imágenes.",
      "Al eliminar un anuncio conservamos solo la fecha en que lo publicaste y si se vendió, para tus totales y el límite diario de publicaciones. Se borra junto con tu cuenta.",
    ],
  },
];

export default function PrivacidadPage() {
  return <PaginaTexto titulo="Privacidad" actualizado="30 de diciembre de 2026" secciones={SECCIONES} />;
}
