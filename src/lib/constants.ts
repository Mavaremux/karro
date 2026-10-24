/** Listas de datos para formularios y filtros */

export const MARCAS = [
  "Audi", "BAIC", "BMW", "BYD", "Chery", "Chevrolet",
  "Chrysler", "Dodge", "FAW", "Ford", "Great Wall",
  "Honda", "Hyundai", "JAC", "Jeep", "Kia", "Land Rover",
  "Lexus", "Mazda", "Mercedes-Benz", "Mitsubishi", "Nissan",
  "Peugeot", "RAM", "Renault", "Suzuki", "Toyota", "Volkswagen",
  "Otra",
] as const;

export const CIUDADES = [
  "Caracas", "Maracaibo", "Valencia", "Barquisimeto", "Maracay",
  "Maturín", "Barinas", "San Cristóbal", "Ciudad Guayana", "Mérida",
  "Cumaná", "Barcelona", "Puerto La Cruz", "Porlamar", "Punto Fijo",
  "Acarigua", "Cabimas", "Coro", "Los Teques", "Guarenas", "Guatire",
  "Carúpano", "Valle de la Pascua", "El Tigre", "Valera", "Turmero",
  "Otra",
] as const;

export const TRANSMISIONES = [
  { value: "manual", label: "Manual" },
  { value: "automatica", label: "Automática" },
] as const;

export const COMBUSTIBLES = [
  { value: "gasolina", label: "Gasolina" },
  { value: "diesel", label: "Diésel" },
  { value: "hibrido", label: "Híbrido" },
  { value: "electrico", label: "Eléctrico" },
  { value: "gas", label: "Gas" },
] as const;

/** Rango exacto de schema.sql: anio between 1950 and 2100 */
export const ANIO_MIN = 1950;
export const ANIO_MAX = new Date().getFullYear() + 1;
