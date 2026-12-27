import type { CSSProperties } from "react";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";

const CAMINOS = [
  {
    titulo: "Si compras",
    pasos: [
      { titulo: "Filtra", texto: "Por marca, precio, año y ciudad. No necesitas cuenta." },
      { titulo: "Revisa la ficha", texto: "Fotos, kilometraje, papeles y estado, según lo declara el vendedor." },
      { titulo: "Escribe", texto: "Hablas por WhatsApp con el vendedor y acuerdan verlo en persona." },
    ],
  },
  {
    titulo: "Si vendes",
    pasos: [
      { titulo: "Llena los datos", texto: "Casi todo se elige de una lista, sin formularios largos." },
      { titulo: "Sube tus fotos", texto: "Hasta 8, directo desde el teléfono. La primera es la portada." },
      { titulo: "Publica", texto: "Dejas tu WhatsApp y los compradores te escriben a ti." },
    ],
  },
];

export function ComoFunciona() {
  return (
    <section className="border-t border-white/10">
      <div className="mx-auto w-full max-w-5xl px-4 py-12">
        <ActivarEnViewport>
          <h2 className="karro-focus-in text-2xl font-bold tracking-tight text-fg">Cómo funciona</h2>
          <p className="mt-2 text-sm text-mute">
            <TextoEscrituraLimpia texto="Tres pasos para comprar, tres para vender." baseDelayMs={200} maxMs={900} />
          </p>
        </ActivarEnViewport>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {CAMINOS.map(({ titulo, pasos }) => (
            <ActivarEnViewport key={titulo}>
              <h3 className="text-lg font-bold text-fg">{titulo}</h3>
              <ol className="mt-4 flex flex-col gap-5">
                {pasos.map((paso, i) => (
                  <li
                    key={paso.titulo}
                    className="karro-char-in flex gap-4 [--dur:400ms]"
                    style={{ "--delay": `${i * 120}ms` } as CSSProperties}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 text-3xl leading-none font-bold text-brand tabular-nums"
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-bold text-fg">{paso.titulo}</p>
                      <p className="mt-0.5 text-sm text-mute">{paso.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </ActivarEnViewport>
          ))}
        </div>
      </div>
    </section>
  );
}
