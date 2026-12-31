import { Suspense } from "react";
import { AutoGrid, AutoGridSkeleton } from "@/components/autos/AutoGrid";
import { Filtros } from "@/components/autos/Filtros";
import { CierrePublicar } from "@/components/home/CierrePublicar";
import { ComoFunciona } from "@/components/home/ComoFunciona";
import { CompraSegura } from "@/components/home/CompraSegura";
import { ExplorarPor } from "@/components/home/ExplorarPor";
import { HeroSection } from "@/components/home/HeroSection";
import { ModalBienvenida } from "@/components/home/ModalBienvenida";
import { PorQueKarro } from "@/components/home/PorQueKarro";
import { PreguntasFrecuentes } from "@/components/home/PreguntasFrecuentes";
import { ANCLA_AUTOS, leerFiltros, type ParametrosURL } from "@/lib/filtros";
import { getUsuario } from "@/lib/supabase/server";

export default async function ExplorarPage({
  searchParams,
}: {
  searchParams: Promise<ParametrosURL>;
}) {
  const { filtros, pagina } = leerFiltros(await searchParams);
  const sinSesion = !(await getUsuario());

  return (
    <>
      <HeroSection filtros={filtros} />
      {/*
        Destacados del día: aquí irá <Spotlight autos={destacadosDelDia} />, en su propia sección y solo
        si destacadosDelDia.length > 0. Hoy la base no marca destacados, así que no se muestra nada.
      */}
      <div id={ANCLA_AUTOS} className="mx-auto flex w-full max-w-5xl scroll-mt-14 flex-col gap-3 px-4 py-4">
        <Filtros valores={filtros} />
        {/* La key excluye la página: "Cargar más" no vuelve a mostrar el skeleton. */}
        <Suspense key={JSON.stringify(filtros)} fallback={<AutoGridSkeleton />}>
          <AutoGrid filtros={filtros} pagina={pagina} />
        </Suspense>
      </div>
      <Suspense>
        <ExplorarPor />
      </Suspense>
      <ComoFunciona />
      <CompraSegura />
      <PorQueKarro />
      <PreguntasFrecuentes />
      <CierrePublicar />
      <ModalBienvenida mostrarInicial={sinSesion} />
    </>
  );
}
