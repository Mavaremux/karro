"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn, FOCO } from "@/lib/utils";
import { ENLACES, enlaceActivo } from "./enlaces";

/** Enlaces de la barra superior. Es lo único del Header que lee la ruta. */
export function EnlacesSuperior() {
  const ruta = usePathname();

  return (
    <nav aria-label="Principal" className="hidden lg:flex">
      {ENLACES.map((enlace) => {
        const activo = enlaceActivo(enlace, ruta);
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "relative flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold transition-colors",
              activo ? "text-fg" : "text-fg/75 hover:bg-white/5 hover:text-fg",
              FOCO
            )}
          >
            {/* En su propia capa: la sombra del vidrio taparía el anillo de foco. */}
            {activo && (
              <span aria-hidden="true" className="absolute inset-0">
                <span className="karro-glass-pill block h-full" />
              </span>
            )}
            <span className="relative">{enlace.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
