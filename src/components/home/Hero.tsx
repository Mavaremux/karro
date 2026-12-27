import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";
import { TextoIntercambioBlur } from "@/components/ui/TextoIntercambioBlur";
import type { Filtros } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";
import { formatearPrecio, urlImagen } from "@/lib/utils";
import type { AutoResumen } from "@/components/autos/AutoCard";
import { Buscador } from "./Buscador";
import { Spotlight, type AutoSpotlight } from "./Spotlight";

const MAX_SPOTLIGHT = 5;
const REMATES = ["rodeos.", "comisiones.", "intermediarios."];
const COLUMNA = "hidden w-[26rem] shrink-0 lg:block";

export function Hero({ filtros }: { filtros: Filtros }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden="true" className="hero-cuadricula absolute inset-0 -z-10" />
      <div aria-hidden="true" className="hero-glow absolute -z-10" />

      <div className="mx-auto flex w-full max-w-5xl items-center gap-10 px-4 py-5 lg:py-7">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3 lg:gap-4">
          <p className="rounded-lg border border-line bg-card px-2.5 py-1 text-xs text-fg">
            Directo entre comprador y vendedor
          </p>
          <h1 className="text-[2rem] leading-[1.05] font-bold tracking-tight text-fg lg:text-5xl">
            Tu próximo carro,{" "}
            <TextoIntercambioBlur className="block" prefijo="sin" palabras={REMATES} />
          </h1>
          <p className="max-w-md text-sm text-mute lg:text-base">
            <TextoEscrituraLimpia
              texto="Encuentra el tuyo y escríbele al dueño por WhatsApp."
              charDelayMs={30}
              maxMs={950}
            />
          </p>
          <Buscador filtros={filtros} />
        </div>

        <Suspense
          fallback={
            <div className={COLUMNA}>
              <Skeleton className="aspect-[16/9]" />
            </div>
          }
        >
          <AutosSpotlight />
        </Suspense>
      </div>
    </section>
  );
}

/** Últimos autos activos reales. Sin autos con foto, la columna no existe. */
async function AutosSpotlight() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("id, marca, modelo, anio, precio_usd, ciudad, imagenes")
    .eq("estado", "activo")
    .order("created_at", { ascending: false })
    .limit(MAX_SPOTLIGHT)
    .returns<Omit<AutoResumen, "km">[]>();

  if (error) {
    console.error("Spotlight:", error.code, error.message);
    return null; // la grilla ya informa el fallo
  }

  const autos = data.flatMap((auto): AutoSpotlight[] => {
    const foto = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_limit,w_800");
    if (!foto) return [];
    return [
      {
        id: auto.id,
        nombre: `${auto.marca} ${auto.modelo} ${auto.anio}`,
        precio: formatearPrecio(auto.precio_usd),
        ciudad: auto.ciudad,
        foto,
      },
    ];
  });

  if (autos.length === 0) return null;
  return (
    <div className={COLUMNA}>
      <Spotlight autos={autos} />
    </div>
  );
}
