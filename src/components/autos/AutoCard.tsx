import Image from "next/image";
import Link from "next/link";
import { Car } from "lucide-react";
import { formatearKm, formatearPrecio, urlImagen } from "@/lib/utils";
import { FavoritoButton } from "./FavoritoButton";
import type { Vehiculo } from "@/types/vehiculo";

export type AutoResumen = Pick<
  Vehiculo,
  "id" | "marca" | "modelo" | "anio" | "precio_usd" | "km" | "ciudad" | "imagenes"
>;

export function AutoCard({ auto }: { auto: AutoResumen }) {
  const portada = urlImagen(auto.imagenes[0], "f_auto,q_auto,c_limit,w_800");

  const nombre = `${auto.marca} ${auto.modelo} ${auto.anio}`;

  return (
    // El corazón va fuera del enlace: un botón dentro de <a> no es HTML válido.
    <div className="relative">
      <Link
        href={`/autos/${auto.id}`}
        className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card active:bg-card-2"
      >
        <div className="relative flex aspect-[4/3] items-center justify-center bg-card-2">
          {portada ? (
            <Image
              src={portada}
              alt={nombre}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <Car size={32} className="text-mute" aria-label="Sin foto" />
          )}
        </div>
        <div className="flex flex-col gap-0.5 p-2.5">
          <span className="text-lg font-bold text-fg">{formatearPrecio(auto.precio_usd)}</span>
          <span className="truncate text-sm text-fg">
            {auto.marca} {auto.modelo}
          </span>
          <span className="truncate text-xs text-mute">
            {auto.anio}
            {auto.km !== null && ` · ${formatearKm(auto.km)}`}
          </span>
          <span className="truncate text-xs text-mute">{auto.ciudad}</span>
        </div>
      </Link>
      <FavoritoButton id={auto.id} nombre={nombre} className="absolute top-1.5 right-1.5 bg-ink/70" />
    </div>
  );
}
