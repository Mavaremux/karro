import { Suspense } from "react";
import { AutoGrid, AutoGridSkeleton } from "@/components/autos/AutoGrid";
import { Filtros } from "@/components/autos/Filtros";
import { Hero } from "@/components/home/Hero";
import { leerFiltros, type ParametrosURL } from "@/lib/filtros";

export default async function ExplorarPage({
  searchParams,
}: {
  searchParams: Promise<ParametrosURL>;
}) {
  const { filtros, pagina } = leerFiltros(await searchParams);

  return (
    <>
      <Hero filtros={filtros} />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-4">
        <Filtros valores={filtros} />
        {/* La key excluye la página: "Cargar más" no vuelve a mostrar el skeleton. */}
        <Suspense key={JSON.stringify(filtros)} fallback={<AutoGridSkeleton />}>
          <AutoGrid filtros={filtros} pagina={pagina} />
        </Suspense>
      </div>
    </>
  );
}
