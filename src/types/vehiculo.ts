/** Tipo de la tabla vehiculos (espejo del schema.sql) */
export type Vehiculo = {
  id: string;
  user_id: string;
  marca: string;
  modelo: string;
  anio: number;
  precio_usd: number;
  km: number | null;
  transmision: "manual" | "automatica" | null;
  combustible: "gasolina" | "diesel" | "hibrido" | "electrico" | "gas" | null;
  ciudad: string;
  descripcion: string | null;
  whatsapp: string;
  imagenes: string[];
  estado: "activo" | "vendido";
  created_at: string;
};

/** Tipo del perfil de usuario */
export type Perfil = {
  id: string;
  nombre: string | null;
  tipo: "particular" | "concesionario";
  nombre_comercial: string | null;
  whatsapp: string | null;
  nombre_publico: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
};
