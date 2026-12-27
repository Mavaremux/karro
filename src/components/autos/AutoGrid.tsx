import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  ORDENES,
  POR_PAGINA,
  SIN_FILTROS,
  condicionesBusqueda,
  hayFiltros,
  ANCLA_AUTOS,
  urlExplorar,
  type Filtros,
} from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";
import { obtenerConcesionarios } from "@/lib/vendedores";
import { AutoCard, type AutoResumen } from "./AutoCard";

const REJILLA = "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4";

export async function AutoGrid({ filtros, pagina }: { filtros: Filtros; pagina: number }) {
  const supabase = await createClient();

  let consulta = supabase
    .from("vehiculos")
    .select("id, user_id, marca, modelo, anio, precio_usd, km, ciudad, imagenes", { count: "exact" })
    .eq("estado", "activo");

  if (filtros.marca) consulta = consulta.eq("marca", filtros.marca);
  if (filtros.ciudad) consulta = consulta.eq("ciudad", filtros.ciudad);
  if (filtros.precio_max) consulta = consulta.lte("precio_usd", Number(filtros.precio_max));
  if (filtros.anio) consulta = consulta.gte("anio", Number(filtros.anio));

  if (filtros.vendedor) consulta = consulta.eq("user_id", filtros.vendedor);
  if (filtros.favoritos) consulta = consulta.in("id", filtros.favoritos.split(","));
  for (const condicion of condicionesBusqueda(filtros.q)) consulta = consulta.or(condicion);

  const orden = ORDENES.find((o) => o.value === filtros.orden) ?? ORDENES[0];

  const { data, count, error } = await consulta
    // Los autos sin kilometraje van al final, no como si tuvieran 0 km.
    .order(orden.columna, { ascending: orden.asc, nullsFirst: false })
    .order("id")
    .range(0, pagina * POR_PAGINA - 1)
    .returns<AutoResumen[]>();

  if (error) {
    console.error("Explorar:", error.code, error.message);
    return (
      <Aviso titulo="No pudimos cargar los autos" texto="Revisa tu conexión y reintenta.">
        <a href={`${urlExplorar(filtros, pagina)}#${ANCLA_AUTOS}`} className="flex min-h-[44px] items-center px-3 font-bold text-brand">
          Reintentar
        </a>
      </Aviso>
    );
  }

  if (data.length === 0) {
    const filtrado = hayFiltros(filtros);
    return (
      <Aviso
        titulo={
          filtros.q
            ? `Ningún auto para “${filtros.q}”`
            : filtrado
              ? "Ningún auto con esos filtros"
              : "Todavía no hay autos publicados"
        }
        texto={filtrado ? "Prueba con otra búsqueda o con menos filtros." : "Sé el primero en publicar el tuyo."}
      >
        <Link href={filtrado ? urlExplorar({ ...SIN_FILTROS, orden: filtros.orden }) : "/publicar"} className="flex min-h-[44px] items-center px-3 font-bold text-brand">
          {filtrado ? "Limpiar filtros" : "Publicar mi auto"}
        </Link>
      </Aviso>
    );
  }

  const total = count ?? data.length;
  // Una sola consulta para todas las tarjetas.
  const concesionarios = await obtenerConcesionarios(data.map((auto) => auto.user_id));

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-mute">
        {total} {total === 1 ? "auto" : "autos"}
        {filtros.vendedor && ` de ${concesionarios.get(filtros.vendedor)?.nombre ?? "este vendedor"}`}
      </p>
      <div className={REJILLA}>
        {data.map((auto) => (
          <AutoCard key={auto.id} auto={auto} concesionario={concesionarios.get(auto.user_id)} />
        ))}
      </div>
      {data.length < total && (
        <Link
          href={urlExplorar(filtros, pagina + 1)}
          scroll={false}
          replace
          className="flex min-h-[48px] items-center justify-center rounded-xl border border-line bg-card text-sm font-bold text-fg active:bg-card-2"
        >
          Cargar más
        </Link>
      )}
    </div>
  );
}

export function AutoGridSkeleton() {
  return (
    <div className={REJILLA} aria-label="Cargando autos">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="aspect-[3/4]" />
      ))}
    </div>
  );
}

function Aviso({
  titulo,
  texto,
  children,
}: {
  titulo: string;
  texto: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-card px-6 py-12 text-center">
      <h2 className="text-base font-bold text-fg">{titulo}</h2>
      <p className="text-sm text-mute">{texto}</p>
      <div className="flex min-h-[44px] items-center text-sm">{children}</div>
    </div>
  );
}
