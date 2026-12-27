import { ChevronDown } from "lucide-react";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";

const PREGUNTAS = [
  {
    p: "¿Cuánto cuesta publicar?",
    r: "Nada. Publicar es gratis y KARRO no cobra comisión por la venta.",
  },
  {
    p: "¿Necesito una cuenta?",
    r: "Para buscar y escribirle a un vendedor, no. Para publicar, sí: así solo tú puedes editar o borrar tu anuncio.",
  },
  {
    p: "¿KARRO vende o garantiza los carros?",
    r: "No. Conectamos a compradores y vendedores. Los datos de cada ficha los declara quien publica, así que revisa el carro y sus papeles antes de pagar.",
  },
  {
    p: "¿Cómo se paga?",
    r: "Directamente entre comprador y vendedor. KARRO no procesa pagos: si alguien te pide pagar “a través de KARRO”, es una estafa.",
  },
  {
    p: "¿Qué hago si un anuncio parece falso?",
    r: "Ábrelo y toca “Reportar anuncio” al final de la ficha. El vendedor no verá tu reporte.",
  },
  {
    p: "Ya vendí mi carro, ¿qué hago?",
    r: "En “Mis autos” márcalo como vendido o elimínalo. Deja de aparecer en las búsquedas.",
  },
];

export function PreguntasFrecuentes() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <ActivarEnViewport>
        <h2 className="karro-focus-in text-2xl font-bold tracking-tight text-fg">Preguntas frecuentes</h2>
      </ActivarEnViewport>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {PREGUNTAS.map(({ p, r }) => (
          // <details> nativo: funciona con teclado y sin JavaScript.
          <details key={p} className="group">
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold text-fg [&::-webkit-details-marker]:hidden">
              {p}
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 text-mute transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="pb-4 text-sm text-mute">{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
