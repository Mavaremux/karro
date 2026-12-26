import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Car } from "lucide-react";
import { BotonCerrarSesion } from "@/components/layout/BotonCerrarSesion";
import { PerfilEditor } from "@/components/perfil/PerfilEditor";
import { obtenerMiPerfil } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { formatearPrecio, urlImagen } from "@/lib/utils";
import type { Vehiculo } from "@/types/vehiculo";

export const metadata: Metadata = {
  title: "Mi perfil | KARRO",
};

const MAX_AUTOS = 6;

type MiAuto = Pick<Vehiculo, "id" | "marca" | "modelo" | "anio" | "precio_usd" | "imagenes" | "estado">;

export default async function PerfilPage() {
  const user = await getUsuario();
  if (!user) redirect("/login?next=/perfil");

  const supabase = await createClient();
  const [perfil, { data: autos, count, error }] = await Promise.all([
    obtenerMiPerfil(),
    supabase
      .from("vehiculos")
      .select("id, marca, modelo, anio, precio_usd, imagenes, estado", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(MAX_AUTOS)
      .returns<MiAuto[]>(),
  ]);

  if (!perfil) throw new Error("Perfil no disponible");
  if (error) throw new Error(`Perfil, autos: ${error.code} ${error.message}`);

  const correo = user.email ?? "";
  const inicial = (perfil.nombre_publico ?? correo).charAt(0) || "K";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-fg">Mi perfil</h1>
          <p className="truncate text-xs text-mute">{correo}</p>
        </div>
        <BotonCerrarSesion className="shrink-0 whitespace-nowrap" />
      </div>

      <PerfilEditor perfil={perfil} inicial={inicial} />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-fg">Mis autos publicados</h2>
          {autos.length > 0 && (
            <Link href="/mis-autos" className="flex min-h-[44px] items-center text-sm font-bold text-brand">
              {(count ?? 0) > MAX_AUTOS ? `Ver los ${count}` : "Administrar"}
            </Link>
          )}
        </div>

        {autos.length === 0 ? (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-line bg-card px-6 py-8 text-center">
            <p className="text-sm text-mute">Aún no has publicado ningún auto.</p>
            <Link href="/publicar" className="flex min-h-[44px] items-center text-sm font-bold text-brand">
              Publicar mi primer auto
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {autos.map((auto) => {
              const portada = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_fill,w_192,h_144");
              const vendido = auto.estado === "vendido";
              return (
                <li key={auto.id}>
                  <Link href={`/autos/${auto.id}`} className="flex items-center gap-3 p-3 active:bg-card-2">
                    <span className="relative flex h-14 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card-2">
                      {portada ? (
                        <Image src={portada} alt="" fill unoptimized className="object-cover" />
                      ) : (
                        <Car size={20} className="text-mute" aria-hidden="true" />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-bold text-fg">{formatearPrecio(auto.precio_usd)}</span>
                      <span className="truncate text-sm text-mute">
                        {auto.marca} {auto.modelo} {auto.anio}
                      </span>
                    </span>
                    <span className={`shrink-0 text-xs font-bold ${vendido ? "text-mute" : "text-good"}`}>
                      {vendido ? "Vendido" : "Activo"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
