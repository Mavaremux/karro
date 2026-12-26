"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Car, ChevronDown, PlusCircle, UserRound } from "lucide-react";
import { Avatar } from "@/components/perfil/Avatar";
import { cn } from "@/lib/utils";
import { BotonCerrarSesion } from "./BotonCerrarSesion";

const ENLACES = [
  { href: "/perfil", label: "Mi perfil", icon: UserRound },
  { href: "/mis-autos", label: "Mis autos", icon: Car },
  { href: "/publicar", label: "Publicar auto", icon: PlusCircle },
];

interface MenuUsuarioProps {
  correo: string;
  nombre: string | null;
  avatar: string | null;
  banner: string | null;
}

export function MenuUsuario({ correo, nombre, avatar, banner }: MenuUsuarioProps) {
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    function alPulsar(e: PointerEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAbierto(false);
    }
    function alTeclear(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setAbierto(false);
      boton.current?.focus();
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
        aria-expanded={abierto}
        aria-controls="menu-usuario"
        aria-label={`Tu cuenta: ${visible}`}
        onClick={() => setAbierto(!abierto)}
        className="flex min-h-[44px] max-w-full items-center gap-2 rounded-xl px-1.5 text-sm text-fg hover:bg-card active:bg-card-2"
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
        <div
          id="menu-usuario"
          className="absolute top-full right-0 mt-1 w-72 overflow-hidden rounded-2xl border border-white/10 bg-ink/85 backdrop-blur-xl"
        >
          <div className="relative h-20 bg-card-2">
            {banner && <Image src={banner} alt="" fill unoptimized className="object-cover" />}
          </div>
          <div className="relative -mt-7 flex flex-col gap-1 px-4 pb-3">
            <Avatar foto={avatar} inicial={inicial} className="h-14 w-14 border-2 border-ink text-xl" />
            <span className="truncate font-bold text-fg">{visible}</span>
            <span className="truncate text-xs text-mute">{correo}</span>
          </div>
          <nav aria-label="Tu cuenta" className="flex flex-col border-y border-white/10 py-1">
            {ENLACES.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setAbierto(false)}
                className="flex min-h-[44px] items-center gap-3 px-4 text-sm text-fg hover:bg-white/5 active:bg-white/10"
              >
                <Icon size={18} className="text-mute" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="p-3">
            <BotonCerrarSesion className="w-full text-sm" />
          </div>
        </div>
      )}
    </div>
  );
}
