import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Car } from "lucide-react";
import { BotonCerrarSesion } from "@/components/layout/BotonCerrarSesion";
import { EstadoCuenta } from "@/components/perfil/EstadoCuenta";
import { PerfilEditor } from "@/components/perfil/PerfilEditor";
import { MIN_VENTAS_CONCESIONARIO_VERIFICADO } from "@/lib/constants";
import { obtenerMiPerfil, obtenerMisEstadisticas } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { formatearPrecio, urlImagen } from "@/lib/utils";
import type { Vehiculo } from "@/types/vehiculo";

export const metadata: Metadata = {
  title: "Mi perfil | KARRO",
};

type MiAuto = Pick<Vehiculo, "id" | "marca" | "modelo" | "anio" | "precio_usd" | "imagenes" | "estado">;

const BOTON =
  "flex min-h-[44px] items-center justify-center rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2";

export default async function PerfilPage() {
  const user = await getUsuario();
  if (!user) redirect("/login?next=/perfil");

  const supabase = await createClient();
  const [perfil, estadisticas, { data: autos, error }] = await Promise.all([
    obtenerMiPerfil(),
    obtenerMisEstadisticas(),
    supabase
      .from("vehiculos")
      .select("id, marca, modelo, anio, precio_usd, imagenes, estado")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<MiAuto[]>(),
  ]);

  // Con campos vacíos por un fallo de lectura, guardar borraría el perfil real.
  if (perfil === undefined) throw new Error("Perfil no disponible");
  if (error) throw new Error(`Perfil, autos: ${error.code} ${error.message}`);

  const correo = user.email ?? "";
  const tipo = perfil?.tipo ?? "particular";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-4">
      <h1 className="karro-focus-in text-xl font-bold text-fg [--dur:300ms]">Mi perfil</h1>

      <PerfilEditor
        inicial={(perfil?.nombre_publico ?? correo).charAt(0) || "K"}
        guardadoInicial={{
          nombre_publico: perfil?.nombre_publico ?? "",
          bio: perfil?.bio ?? "",
          avatar_url: perfil?.avatar_url ?? null,
          banner_url: perfil?.banner_url ?? null,
        }}
        correo={correo}
      />

      <EstadoCuenta
        tipo={tipo}
        verificado={
          tipo === "concesionario" &&
          (estadisticas?.vendidos_total ?? 0) >= MIN_VENTAS_CONCESIONARIO_VERIFICADO
        }
        estadisticas={estadisticas}
      />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-fg">Mis autos publicados</h2>
          {autos.length > 0 && (
            <Link
              href="/mis-autos"
              className="flex min-h-[44px] shrink-0 items-center text-sm font-bold text-brand"
            >
              Administrar
            </Link>
          )}
        </div>

        {autos.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-line bg-card px-6 py-8 text-center">
            <p className="text-sm text-mute">Aún no has publicado ningún auto.</p>
            <Link
              href="/publicar"
              className="flex min-h-[44px] items-center rounded-xl bg-brand px-5 text-sm font-bold text-black active:bg-brand-hover"
            >
              Publicar mi primer auto
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {autos.map((auto) => {
              const nombre = `${auto.marca} ${auto.modelo} ${auto.anio}`;
              const portada = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_limit,w_800");
              const vendido = auto.estado === "vendido";
              return (
                <li key={auto.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-card">
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-card-2">
                    {portada ? (
                      <Image src={portada} alt="" fill unoptimized className="object-cover" />
                    ) : (
                      <Car size={24} className="text-mute" aria-hidden="true" />
                    )}
                    <span
                      className={`absolute top-2 left-2 rounded-lg bg-ink/85 px-2 py-1 text-xs font-bold ${
                        vendido ? "text-mute" : "text-good"
                      }`}
                    >
                      {vendido ? "Vendido" : "Activo"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5 p-2.5">
                    <span className="text-lg font-bold text-fg">{formatearPrecio(auto.precio_usd)}</span>
                    <span className="truncate text-sm text-mute">{nombre}</span>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Link href={`/autos/${auto.id}`} aria-label={`Ver ${nombre}`} className={BOTON}>
                        Ver
                      </Link>
                      <Link
                        href={`/mis-autos/${auto.id}/editar`}
                        aria-label={`Editar ${nombre}`}
                        className={BOTON}
                      >
                        Editar
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <BotonCerrarSesion className="w-full text-sm" />
    </div>
  );
}
