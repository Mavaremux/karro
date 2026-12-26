"use client";

import { Heart } from "lucide-react";
import { alternarFavorito, useFavoritos } from "@/lib/favoritos";
import { cn } from "@/lib/utils";

export function FavoritoButton({
  id,
  nombre,
  className,
}: {
  id: string;
  nombre: string;
  className?: string;
}) {
  const activo = useFavoritos().split(",").includes(id);

  return (
    <button
      type="button"
      aria-pressed={activo}
      aria-label={`Guardar ${nombre} en favoritos`}
      onClick={() => alternarFavorito(id)}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90 motion-reduce:transform-none",
        activo ? "text-brand" : "text-fg",
        className
      )}
    >
      <Heart size={20} fill={activo ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
