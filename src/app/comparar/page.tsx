import type { Metadata } from "next";
import { SelectorComparar } from "@/components/comparar/SelectorComparar";
import { TablaComparar, type AutoComparado } from "@/components/comparar/TablaComparar";
import { leerIds, resumen } from "@/lib/comparar-logica";
import { createClient } from "@/lib/supabase/server";
import { obtenerConcesionarios, obtenerVendedores } from "@/lib/vendedores";

export const metadata: Metadata = {
  title: "Comparar autos | KARRO",
  description: "Compara hasta 3 autos usados lado a lado.",
};

export default async function CompararPage({
  searchParams,
}: {
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
}) {
  const pedidos = leerIds((await searchParams).ids);
  let autos: AutoComparado[] = [];

  if (pedidos.length) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("vehiculos")
      .select(
        "id, user_id, marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, imagenes, estado, created_at, estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color, placa_ultimo_digito, condicion_tags"
      )
      .in("id", pedidos)
      .eq("estado", "activo")
      .returns<AutoComparado[]>();
    if (error) throw new Error(`Comparar: ${error.code} ${error.message}`);
    // El orden lo manda el enlace, no la base.
    autos = pedidos.flatMap((id) => data.find((a) => a.id === id) ?? []);
  }

  const [vendedores, concesionarios] = await Promise.all([
    obtenerVendedores(autos.map((a) => a.user_id)),
    obtenerConcesionarios(autos.map((a) => a.user_id)),
  ]);
  const frases = resumen(autos.map((a) => ({ ...a, nombre: `${a.marca} ${a.modelo}` })));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-fg">
          Comparar
          <span className="rounded-lg border border-brand/40 px-2 py-0.5 text-xs text-brand">Beta</span>
        </h1>
        <p className="text-sm text-mute">
          {autos.length >= 2 ? "Los datos los declara cada vendedor." : "Elige 2 o 3 carros para verlos lado a lado."}
        </p>
      </div>

      {autos.length < pedidos.length && (
        <p role="status" className="rounded-xl border border-line bg-card p-3 text-sm text-fg">
          Algún carro de este enlace ya se vendió o fue eliminado.
        </p>
      )}

      {autos.length === 1 && (
        <p className="rounded-xl border border-line bg-card p-3 text-sm text-fg">
          Tienes {autos[0].marca} {autos[0].modelo}. Añade otro para comparar.
        </p>
      )}

      {autos.length >= 2 && (
        <>
          <section aria-labelledby="cambia" className="rounded-xl border border-line bg-card p-4">
            <h2 id="cambia" className="text-base font-bold text-fg">
              Lo que cambia
            </h2>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-fg">
              {frases.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
          <TablaComparar autos={autos} vendedores={vendedores} concesionarios={concesionarios} />
        </>
      )}

      <SelectorComparar elegidos={autos.map((a) => ({ id: a.id, nombre: `${a.marca} ${a.modelo} ${a.anio}` }))} />
    </div>
  );
}
