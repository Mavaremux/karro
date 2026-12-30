import type { CSSProperties } from "react";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { TextoEnfoqueEmpuje } from "@/components/ui/TextoEnfoqueEmpuje";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";
import { SecuenciaCine } from "./SecuenciaCine";

// Mismo plano con dos encuadres: el carro va a la derecha y en un teléfono quedaría fuera del cuadro.
const VIDEO = { ancho: "/video/karro-compra-ancho.mp4", movil: "/video/karro-compra-movil.mp4" };

const SUBTITULO =
  "El marketplace automotriz directo de Venezuela: sin rodeos, sin comisiones y trato real por WhatsApp.";

const PILARES = [
  { titulo: "Gratis", texto: "Publica tu vehículo sin costo ni comisiones ocultas." },
  { titulo: "Directo", texto: "Habla por WhatsApp con el dueño o concesionario." },
  { titulo: "Claro", texto: "Precio, kilometraje, ciudad, estado y fotos en cada ficha." },
  { titulo: "Rápido", texto: "Sube tu anuncio desde el teléfono en 3 pasos." },
];

export function PorQueKarro() {
  return (
    <SecuenciaCine
      video={VIDEO}
      resumen={
        <>
          <h2>¿Por qué KARRO?</h2>
          <p>{SUBTITULO}</p>
          <ul>
            {PILARES.map(({ titulo, texto }) => (
              <li key={titulo}>
                {titulo}: {texto}
              </li>
            ))}
          </ul>
        </>
      }
    >
      <ActivarEnViewport className="flex flex-col gap-8 lg:gap-12">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-fg lg:text-4xl">
            <TextoEnfoqueEmpuje base="¿Por qué" extension="KARRO?" extensionClassName="text-brand" />
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-fg/80">
            <TextoEscrituraLimpia texto={SUBTITULO} baseDelayMs={500} />
          </p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILARES.map(({ titulo, texto }, i) => (
            <li
              key={titulo}
              className="karro-subir border-t border-white/25 pt-3"
              style={{ "--delay": `${i * 90}ms` } as CSSProperties}
            >
              <h3 className="text-lg font-semibold text-white">{titulo}</h3>
              <p className="mt-1 text-sm text-fg">{texto}</p>
            </li>
          ))}
        </ul>
      </ActivarEnViewport>
    </SecuenciaCine>
  );
}
