import Link from "next/link";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { ANCLA_AUTOS, SIN_FILTROS, urlExplorar } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";

const MAX_OPCIONES = 8;

/** Las más frecuentes primero. "Otra" no dice nada como acceso directo. */
function masFrecuentes(valores: string[]): string[] {
  const veces = new Map<string, number>();
  for (const v of valores) if (v !== "Otra") veces.set(v, (veces.get(v) ?? 0) + 1);
  return [...veces]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
    .slice(0, MAX_OPCIONES)
    .map(([valor]) => valor);
}

/** Accesos por ciudad y marca, solo con autos activos: ningún enlace lleva a una lista vacía. */
export async function ExplorarPor() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("marca, ciudad")
    .eq("estado", "activo")
    .order("created_at", { ascending: false })
    .limit(500)
    .returns<{ marca: string; ciudad: string }[]>();

  if (error) {
    console.error("Explorar por:", error.code, error.message);
    return null; // la grilla ya informa el fallo
  }

  const grupos = [
    { clave: "ciudad", titulo: "Por ciudad", opciones: masFrecuentes(data.map((a) => a.ciudad)) },
    { clave: "marca", titulo: "Por marca", opciones: masFrecuentes(data.map((a) => a.marca)) },
  ].filter((g) => g.opciones.length > 0);
  if (grupos.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12">
      <ActivarEnViewport>
        <h2 className="karro-focus-in text-2xl font-bold tracking-tight text-fg">Encuentra uno cerca de ti</h2>
      </ActivarEnViewport>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {grupos.map(({ clave, titulo, opciones }) => (
          <div key={clave}>
            <h3 className="text-sm text-mute">{titulo}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {opciones.map((valor) => (
                <li key={valor}>
                  <Link
                    href={`${urlExplorar({ ...SIN_FILTROS, [clave]: valor })}#${ANCLA_AUTOS}`}
                    className="flex min-h-[44px] items-center rounded-xl border border-line bg-card px-4 text-sm font-bold text-fg transition-colors hover:border-brand active:bg-card-2"
                  >
                    {valor}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
