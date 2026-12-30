import type { Metadata } from "next";
import { Comparador } from "@/components/comparar/Comparador";
import { crearVista, type AutoComparado } from "@/components/comparar/vista";
import { leerIds } from "@/lib/comparar-logica";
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

  return (
    <Comparador
      autos={autos.map((a) => crearVista(a, vendedores.get(a.user_id) ?? null, concesionarios.get(a.user_id) ?? null))}
      faltan={autos.length < pedidos.length}
    />
  );
}
