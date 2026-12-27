import type { CSSProperties } from "react";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { TextoEnfoqueEmpuje } from "@/components/ui/TextoEnfoqueEmpuje";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";

const PILARES = [
  { pill: "Gratis", texto: "Publica tu vehículo sin costo ni comisiones ocultas." },
  { pill: "Directo", texto: "Habla por WhatsApp con el dueño o concesionario." },
  { pill: "Claro", texto: "Precio, kilometraje, ciudad, estado y fotos en cada ficha." },
  { pill: "Rápido", texto: "Sube tu anuncio desde el teléfono en 3 pasos." },
];

export function PorQueKarro() {
  return (
    <section className="overflow-x-clip border-y border-white/10 bg-white/[0.03]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12">
        <ActivarEnViewport className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-fg lg:text-4xl">
            <TextoEnfoqueEmpuje base="¿Por qué" extension="KARRO?" extensionClassName="text-brand" />
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-mute">
            <TextoEscrituraLimpia
              texto="El marketplace automotriz directo de Venezuela: sin rodeos, sin comisiones y trato real por WhatsApp."
              charDelayMs={28}
              baseDelayMs={300}
              maxMs={900}
            />
          </p>
        </ActivarEnViewport>
        <ActivarEnViewport>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILARES.map(({ pill, texto }, i) => (
              <li
                key={pill}
                className="karro-char-in flex flex-col items-start gap-2.5 [--dur:400ms]"
                style={{ "--delay": `${i * 90}ms` } as CSSProperties}
              >
                <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-ink">{pill}</span>
                <span className="text-sm text-fg">{texto}</span>
              </li>
            ))}
          </ul>
        </ActivarEnViewport>
      </div>
    </section>
  );
}
