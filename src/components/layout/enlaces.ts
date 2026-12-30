import { ArrowLeftRight, Car, PlusCircle, Search, type LucideIcon } from "lucide-react";

export interface Enlace {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Los cuatro destinos principales. Los usan la barra superior (desde lg) y la inferior (por debajo). */
export const ENLACES: readonly Enlace[] = [
  { href: "/", label: "Explorar", icon: Search },
  { href: "/comparar", label: "Comparar", icon: ArrowLeftRight },
  { href: "/publicar", label: "Publicar", icon: PlusCircle },
  { href: "/mis-autos", label: "Mis autos", icon: Car },
];

/** Incluye las páginas de dentro, como /mis-autos/[id]/editar. */
export function enlaceActivo({ href }: Enlace, ruta: string): boolean {
  return ruta === href || (href !== "/" && ruta.startsWith(`${href}/`));
}
