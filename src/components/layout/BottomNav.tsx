"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, PlusCircle, Car, ArrowLeftRight } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 h-(--nav-alto) border-t border-line bg-ink pb-[env(safe-area-inset-bottom)]">
      {/* Cuatro columnas iguales; en desktop no se estiran a todo el ancho. */}
      <div className="mx-auto grid h-full max-w-lg grid-cols-4">
        {/* Explorar */}
        <NavItem href="/" label="Explorar" icon={Search} active={pathname === "/"} />

        <NavItem href="/comparar" label="Comparar" icon={ArrowLeftRight} active={pathname === "/comparar"} />

        {/* Publicar — botón central destacado */}
        <div className="flex items-center justify-center">
          <Link
            href="/publicar"
            className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-brand px-4 py-2 text-black active:bg-brand-hover"
            aria-label="Publicar auto"
          >
            <PlusCircle size={22} strokeWidth={2.5} />
            <span className="text-[10px] font-bold leading-none">Publicar</span>
          </Link>
        </div>

        {/* Mis autos */}
        <NavItem href="/mis-autos" label="Mis autos" icon={Car} active={pathname.startsWith("/mis-autos")} />
      </div>
    </nav>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
        active ? "text-brand" : "text-mute hover:text-fg"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={22} strokeWidth={active ? 2.5 : 2} />
      <span className="text-[10px] leading-none">{label}</span>
    </Link>
  );
}
