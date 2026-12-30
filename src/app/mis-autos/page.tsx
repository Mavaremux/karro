import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Car } from "lucide-react";
import { AccionesVehiculo } from "@/components/autos/AccionesVehiculo";
import { createClient, getUsuario } from "@/lib/supabase/server";
import { formatearPrecio, urlImagen } from "@/lib/utils";
import type { Vehiculo } from "@/types/vehiculo";

export const metadata: Metadata = {
  title: "Mis autos | KARRO",
};

type MiAuto = Pick<
  Vehiculo,
  "id" | "marca" | "modelo" | "anio" | "precio_usd" | "imagenes" | "estado"
>;

export default async function MisAutosPage() {
  const user = await getUsuario();
  if (!user) redirect("/login?next=/mis-autos");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehiculos")
    .select("id, marca, modelo, anio, precio_usd, imagenes, estado")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .returns<MiAuto[]>();

  if (error) throw new Error(`Mis autos: ${error.code} ${error.message}`);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-4">
      <div>
        <h1 className="karro-focus-in text-xl font-bold text-fg [--dur:300ms]">Mis autos</h1>
        <p className="text-xs break-all text-mute">{user.email}</p>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-card px-6 py-12 text-center">
          <h2 className="text-base font-bold text-fg">Aún no has publicado</h2>
          <Link href="/publicar" className="flex min-h-[44px] items-center text-sm font-bold text-brand">
            Publicar mi primer auto
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((auto) => {
            const portada = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_limit,w_800");
            const vendido = auto.estado === "vendido";
            return (
              <li key={auto.id} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-3">
                <Link href={`/autos/${auto.id}`} className="flex gap-3">
                  <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card-2">
                    {portada ? (
                      <Image src={portada} alt="" fill unoptimized className="object-cover" />
                    ) : (
                      <Car size={24} className="text-mute" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-lg font-bold text-fg">{formatearPrecio(auto.precio_usd)}</span>
                    <span className="truncate text-sm text-fg">
                      {auto.marca} {auto.modelo} {auto.anio}
                    </span>
                    <span className={`text-xs font-bold ${vendido ? "text-mute" : "text-good"}`}>
                      {vendido ? "Vendido" : "Activo"}
                    </span>
                  </div>
                </Link>
                {!vendido && (
                  <Link
                    href={`/autos/${auto.id}#kit-venta`}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-brand/40 text-sm font-bold text-brand active:bg-card-2"
                  >
                    Kit de venta
                  </Link>
                )}
                <AccionesVehiculo id={auto.id} vendido={vendido} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
