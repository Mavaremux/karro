"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Car, ChevronDown, PlusCircle, Store, UserRound } from "lucide-react";
import { Avatar } from "@/components/perfil/Avatar";
import { cn } from "@/lib/utils";
import { BotonCerrarSesion } from "./BotonCerrarSesion";
import { ModalConcesionarios } from "./ModalConcesionarios";

const ENLACES = [
  { href: "/perfil", label: "Mi perfil", icon: UserRound },
  { href: "/mis-autos", label: "Mis autos", icon: Car },
  { href: "/publicar", label: "Publicar auto", icon: PlusCircle },
];

const ITEM =
  "flex min-h-[44px] w-full items-center gap-3 px-4 text-sm text-fg hover:bg-white/5 active:bg-white/10";

interface MenuUsuarioProps {
  correo: string;
  nombre: string | null;
  concesionario: boolean;
  avatar: string | null;
  banner: string | null;
}

/** La key lo cierra en cualquier cambio de ruta, también con el botón "atrás". */
export function MenuUsuario(props: MenuUsuarioProps) {
  return <Menu key={usePathname()} {...props} />;
}

function Menu({ correo, nombre, concesionario, avatar, banner }: MenuUsuarioProps) {
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    function alPulsar(e: PointerEvent) {
      if (e.target instanceof Node && !raiz.current?.contains(e.target)) setAbierto(false);
    }
    function alTeclear(e: KeyboardEvent) {
      // Con el modal de concesionarios encima, las teclas son suyas.
      if (raiz.current?.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = [...(raiz.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])].filter(
          (el) => el.offsetParent !== null
        );
        if (items.length === 0) return;
        e.preventDefault();
        const actual = items.findIndex((el) => el === document.activeElement);
        const paso = e.key === "ArrowDown" ? 1 : actual === -1 ? 0 : -1;
        items[(actual + paso + items.length) % items.length].focus();
      }
    }
    document.addEventListener("pointerdown", alPulsar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("pointerdown", alPulsar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierto]);

  const visible = nombre ?? correo.split("@")[0];
  const inicial = visible.charAt(0) || "K";

  return (
    <div ref={raiz} className="relative min-w-0">
      <button
        ref={boton}
        type="button"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls="menu-usuario"
        aria-label={`Tu cuenta: ${visible}`}
        onClick={() => setAbierto(!abierto)}
        className="flex min-h-[44px] max-w-full items-center gap-2 rounded-xl px-1.5 text-sm text-fg hover:bg-white/5 active:bg-white/10"
      >
        <Avatar foto={avatar} inicial={inicial} className="h-8 w-8 text-sm" />
        <span className="max-w-40 truncate">{visible}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn("shrink-0 text-mute transition-transform", abierto && "rotate-180")}
        />
      </button>

      {abierto && (
        <div className="absolute top-full right-0 mt-1 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#111113]/95 shadow-2xl backdrop-blur-xl">
          <div className="banner-vacio relative h-20">
            {banner && <Image src={banner} alt="" fill unoptimized className="object-cover" />}
          </div>
          <div className="relative -mt-7 flex flex-col items-start gap-1 border-b border-white/10 px-4 pb-3">
            <Avatar foto={avatar} inicial={inicial} className="h-14 w-14 border-2 border-ink text-xl" />
            <span className="max-w-full truncate font-bold text-fg">{visible}</span>
            <span className="max-w-full truncate text-xs text-mute">{correo}</span>
            {concesionario && (
              <span className="mt-1 rounded-lg border border-brand/40 px-2 py-0.5 text-xs font-bold text-brand">
                Concesionario
              </span>
            )}
          </div>
          <div id="menu-usuario" role="menu" aria-label="Tu cuenta" className="py-1">
            {ENLACES.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} role="menuitem" onClick={() => setAbierto(false)} className={ITEM}>
                <Icon size={18} className="text-mute" aria-hidden="true" />
                {label}
              </Link>
            ))}
            <div className="sm:hidden">
              <ModalConcesionarios role="menuitem" className={ITEM}>
                <Store size={18} className="text-mute" aria-hidden="true" />
                Concesionarios
              </ModalConcesionarios>
            </div>
            <div className="mt-1 border-t border-white/10 px-3 pt-3 pb-2">
              <BotonCerrarSesion role="menuitem" className="w-full text-sm" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
