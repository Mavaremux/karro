import type { CSSProperties } from "react";
import { Banknote, FileText, Flag, Hash, MapPin, Wrench } from "lucide-react";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";

const CONSEJOS = [
  { icon: MapPin, titulo: "Míralo en persona", texto: "De día, en un lugar público y acompañado." },
  { icon: Banknote, titulo: "No des adelantos", texto: "Nadie serio te pide dinero para apartar un carro que no has visto." },
  { icon: FileText, titulo: "Revisa el título", texto: "Compara el nombre con la cédula. Si vende con poder, confirma que siga vigente." },
  { icon: Hash, titulo: "Compara los seriales", texto: "Los de carrocería y motor deben coincidir con los del título." },
  { icon: Wrench, titulo: "Lleva un mecánico", texto: "Una revisión cuesta mucho menos que una sorpresa." },
  { icon: Flag, titulo: "Reporta lo raro", texto: "Cada ficha tiene un botón para reportar el anuncio, sin crear cuenta." },
];

export function CompraSegura() {
  return (
    <section className="border-t border-white/10">
      <div className="mx-auto w-full max-w-5xl px-4 py-12">
        <ActivarEnViewport>
          <h2 className="karro-focus-in text-2xl font-bold tracking-tight text-fg">Compra seguro</h2>
          <p className="mt-2 max-w-xl text-sm text-mute">
            <TextoEscrituraLimpia
              texto="KARRO no revisa los carros ni recibe pagos. Antes de entregar dinero, haz esto:"
              baseDelayMs={200}
              maxMs={900}
            />
          </p>
        </ActivarEnViewport>
        <ActivarEnViewport className="mt-8">
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {CONSEJOS.map(({ icon: Icon, titulo, texto }, i) => (
              <li
                key={titulo}
                className="karro-char-in flex gap-3 [--dur:400ms]"
                style={{ "--delay": `${i * 80}ms` } as CSSProperties}
              >
                <Icon size={20} className="mt-0.5 shrink-0 text-good" aria-hidden="true" />
                <div>
                  <h3 className="font-bold text-fg">{titulo}</h3>
                  <p className="mt-0.5 text-sm text-mute">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </ActivarEnViewport>
      </div>
    </section>
  );
}
