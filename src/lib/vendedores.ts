import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { TRANSFORMACION_AVATAR, urlImagen } from "@/lib/utils";

type FilaPublica = {
  tipo: string;
  nombre_comercial: string | null;
  nombre_publico: string | null;
  avatar_url: string | null;
};

/** Datos públicos si el vendedor es concesionario (vista 002 + 005, sin correo ni teléfono). */
export const obtenerConcesionario = cache(
  async (userId: string): Promise<{ nombre: string; avatar: string | null } | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("perfiles_publicos")
      .select("tipo, nombre_comercial, nombre_publico, avatar_url")
      .eq("id", userId)
      .maybeSingle<FilaPublica>();

    // Sin la vista todo funciona igual, solo que sin insignia.
    if (error || data?.tipo !== "concesionario") return null;
    return {
      nombre: data.nombre_comercial?.trim() || data.nombre_publico || "Concesionario",
      avatar: urlImagen(data.avatar_url, TRANSFORMACION_AVATAR),
    };
  }
);
