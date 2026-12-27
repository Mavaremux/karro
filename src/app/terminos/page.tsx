import type { Metadata } from "next";
import { PaginaTexto } from "@/components/layout/PaginaTexto";

export const metadata: Metadata = {
  title: "Términos de uso | KARRO",
  description: "Qué hace KARRO, qué no hace y las reglas para publicar.",
};

const SECCIONES = [
  {
    titulo: "Qué es KARRO",
    parrafos: [
      "KARRO es un sitio de anuncios de vehículos en Venezuela. Permite que quien vende publique su carro y que quien compra lo encuentre y le escriba por WhatsApp.",
      "KARRO no es dueño de los vehículos, no los vende, no los inspecciona y no participa en la negociación entre las partes.",
    ],
  },
  {
    titulo: "Pagos",
    parrafos: [
      "Publicar es gratis y KARRO no cobra comisión. KARRO no recibe, retiene ni procesa pagos por los vehículos. El precio, la forma de pago y el traspaso se acuerdan directamente entre comprador y vendedor.",
    ],
  },
  {
    titulo: "Si publicas",
    parrafos: [
      "Publica solo vehículos que puedas vender legalmente, con datos ciertos y con fotos propias del vehículo que ofreces.",
      "Eres responsable del contenido de tu anuncio. Cuando el carro se venda, márcalo como vendido o elimina el anuncio.",
    ],
  },
  {
    titulo: "Si compras",
    parrafos: [
      "Los datos de cada ficha los declara quien publica. KARRO no los verifica. Revisa el vehículo, sus seriales y sus documentos en persona antes de entregar dinero.",
    ],
  },
  {
    titulo: "Anuncios que podemos retirar",
    parrafos: [
      "Podemos retirar anuncios falsos, engañosos, con fotos de otras personas o que parezcan una estafa, y limitar las cuentas que los publiquen. Cualquier persona puede reportar un anuncio desde su ficha.",
    ],
  },
  {
    titulo: "Cambios",
    parrafos: ["Si estos términos cambian, publicaremos aquí la nueva versión con su fecha."],
  },
];

export default function TerminosPage() {
  return <PaginaTexto titulo="Términos de uso" actualizado="27 de diciembre de 2026" secciones={SECCIONES} />;
}
