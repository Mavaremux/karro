"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ENLACES, enlaceActivo } from "./enlaces";

/** Por debajo de lg. Desde ahí los mismos enlaces van en el Header y --nav-alto vale 0. */
export function BottomNav() {
  const ruta = usePathname();

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-50 h-(--nav-alto) border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {/* Cuatro columnas iguales; en tablet no se estiran a todo el ancho. */}
      <div className="mx-auto grid h-full max-w-lg grid-cols-4">
        {ENLACES.map((enlace) => {
          const { href, label, icon: Icon } = enlace;
          const activo = enlaceActivo(enlace, ruta);

          // Publicar: botón central destacado.
          if (href === "/publicar")
            return (
              <div key={href} className="flex items-center justify-center">
                <Link
                  href={href}
                  aria-label="Publicar auto"
                  className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-brand px-4 py-2 text-black active:bg-brand-hover"
                >
                  <Icon size={22} strokeWidth={2.5} aria-hidden="true" />
                  <span className="text-[10px] leading-none font-bold">{label}</span>
                </Link>
              </div>
            );

          return (
            <Link
              key={href}
              href={href}
              aria-current={activo ? "page" : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                activo ? "text-brand" : "text-mute hover:text-fg"
              }`}
            >
              <Icon size={22} strokeWidth={activo ? 2.5 : 2} aria-hidden="true" />
              <span className="text-[10px] leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
