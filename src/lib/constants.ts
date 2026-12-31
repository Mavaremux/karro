/** Listas de datos para formularios y filtros */

export const MARCAS = [
  "Audi", "BAIC", "BMW", "BYD", "Chery", "Chevrolet",
  "Chrysler", "Dodge", "FAW", "Ford", "Great Wall",
  "Honda", "Hyundai", "JAC", "Jeep", "Kia", "Land Rover",
  "Lexus", "Mazda", "Mercedes-Benz", "Mitsubishi", "Nissan",
  "Peugeot", "RAM", "Renault", "Suzuki", "Toyota", "Volkswagen",
  "Otra",
] as const;

/** La base no guarda la carrocería: buscar "camionetas" equivale a buscar estas marcas y modelos. */
export const CAMIONETAS = {
  marcas: ["Jeep", "Land Rover", "RAM"],
  modelos: [
    "4Runner", "Amarok", "Autana", "Blazer", "Bronco", "Captiva", "Compass", "CR-V", "CX-5", "D-Max",
    "Duster", "Durango", "EcoSport", "Escape", "Expedition", "Explorer", "F-150", "F150", "F-250",
    "Fortuner", "Frontier", "Hilux", "L200", "Land Cruiser", "LUV", "Montero", "Outlander", "Pathfinder",
    "Patrol", "Prado", "Ranger", "RAV4", "Santa Fe", "Silverado", "Sorento", "Sportage", "Suburban",
    "Tacoma", "Tahoe", "Terios", "Tiggo", "Tiguan", "Tucson", "Tundra", "Vitara", "Wingle", "X-Trail",
  ],
} as const;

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

/** Mismos valores que el CHECK de 004_reportes.sql */
export const MOTIVOS_REPORTE = [
  { value: "estafa", label: "Parece una estafa" },
  { value: "datos_falsos", label: "Los datos o las fotos son falsos" },
  { value: "ya_vendido", label: "Ya se vendió" },
  { value: "otro", label: "Otro motivo" },
] as const;

export const MAX_DETALLE_REPORTE = 300;

/** Los ids viajan en la URL al filtrar: el tope la mantiene en un largo seguro. */
export const MAX_FAVORITOS = 60;

/** Debe coincidir con "Minimum password length" en Supabase. */
export const CLAVE_MIN = 8;

/** Mismos límites que los CHECK de 005_perfil_completo.sql */
export const MAX_NOMBRE_PUBLICO = 60;
export const MAX_BIO = 300;

/** Detalles de confianza: mismos valores que los CHECK de 003_especificaciones_extra.sql */
export const ESTADO_CAUCHOS = [
  { value: "nuevos", label: "Nuevos" },
  { value: "buen_estado", label: "Buen estado" },
  { value: "media_vida", label: "Media vida" },
  { value: "para_cambiar", label: "Para cambiar" },
] as const;

export const AIRE_ACONDICIONADO = [
  { value: "funciona", label: "Funciona" },
  { value: "requiere_revision", label: "Requiere revisión" },
  { value: "no_tiene", label: "No tiene" },
] as const;

export const CANTIDAD_DUENOS = [
  { value: "1", label: "1 dueño" },
  { value: "2", label: "2 dueños" },
  { value: "3_mas", label: "3 o más" },
] as const;

export const PAPELES_OPCIONES = [
  { value: "titulo_listo", label: "Título listo" },
  { value: "con_poder", label: "Con poder" },
  { value: "en_tramite", label: "En trámite" },
] as const;

export const LLAVES_OPCIONES = [
  { value: 1, label: "1 llave" },
  { value: 2, label: "2 llaves" },
] as const;

export const CONDICION_TAGS = [
  { value: "motor_hecho", label: "Motor hecho/nuevo" },
  { value: "caja_hecha", label: "Caja hecha/nueva" },
  { value: "pintura_detalles", label: "Pintura con detalles" },
  { value: "sin_detalles", label: "Sin detalles estéticos" },
  { value: "servicios_al_dia", label: "Servicios al día" },
  { value: "cauchos_originales", label: "Cauchos originales" },
] as const;

export const MAX_COLOR = 30;

/** Intención de compra: solo redacta el mensaje de WhatsApp. No se guarda ni se cobra nada. */
export const FORMAS_PAGO = [
  { value: "efectivo", label: "Contado efectivo" },
  { value: "zelle", label: "Zelle" },
  { value: "usdt", label: "USDT" },
  { value: "transferencia", label: "Transferencia" },
  { value: "parte_de_pago", label: "Parte de pago" },
] as const;

export const DISPONIBILIDAD = [
  { value: "hoy", label: "Hoy" },
  { value: "esta_semana", label: "Esta semana" },
  { value: "fin_de_semana", label: "El fin de semana" },
] as const;

export const MAX_COMPRADOR = 60;

/** Mismos límites que limites_cuenta() en 007_concesionarios.sql, que es quien los impone. */
export const MAX_FOTOS_PARTICULAR = 8;
export const MAX_FOTOS_CONCESIONARIO = 16;
export const CUOTA_DIARIA_PARTICULAR = 5;
export const CUOTA_DIARIA_CONCESIONARIO = 25;

/** Sin tipo conocido se aplica el límite menor. */
export function obtenerLimitesCuenta(tipo: string | null | undefined) {
  return tipo === "concesionario"
    ? { maxFotos: MAX_FOTOS_CONCESIONARIO, cuotaDiaria: CUOTA_DIARIA_CONCESIONARIO }
    : { maxFotos: MAX_FOTOS_PARTICULAR, cuotaDiaria: CUOTA_DIARIA_PARTICULAR };
}

/** Mismos valores y límites que los CHECK de negocios_concesionario (008). */
export const MODALIDADES = [
  { value: "local", label: "Local propio" },
  { value: "consignacion", label: "Solo consignación" },
  { value: "ambos", label: "Local y consignación" },
] as const;

export const EXPERIENCIA = [
  { value: "menos_1", label: "Menos de 1 año" },
  { value: "1_3", label: "1 a 3 años" },
  { value: "4_10", label: "4 a 10 años" },
  { value: "mas_10", label: "Más de 10 años" },
] as const;

export const MAX_NOMBRE_COMERCIAL = 100;
export const MAX_DIRECCION = 160;
export const MAX_ZONA = 100;
export const MAX_RESPONSABLE = 80;
export const MAX_CARGO = 60;
