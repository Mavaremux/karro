import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { KarroLogo } from "@/components/ui/KarroLogo";
import { obtenerMiPerfil } from "@/lib/perfil";
import { getUsuario } from "@/lib/supabase/server";
import { obtenerConcesionario } from "@/lib/vendedores";
import { cn, FOCO, TRANSFORMACION_AVATAR_MINI, TRANSFORMACION_BANNER, urlImagen } from "@/lib/utils";
import { EnlacesSuperior } from "./EnlacesSuperior";
import { MenuUsuario } from "./MenuUsuario";
import { ModalConcesionarios } from "./ModalConcesionarios";

// Server Component: el estado de sesión llega resuelto en el HTML, sin parpadeos.
export async function Header() {
  const user = await getUsuario();
  // Sin fila en perfiles se degrada a la inicial y el correo abreviado.
  const perfil = await obtenerMiPerfil();
  const concesionario = user && perfil?.tipo === "concesionario" ? await obtenerConcesionario(user.id) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10">
      {/* El vidrio va en su propia capa: dentro de un padre con blur, el del menú no funcionaría. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-ink supports-[backdrop-filter:blur(1px)]:bg-ink/70 supports-[backdrop-filter:blur(1px)]:backdrop-blur-md supports-[backdrop-filter:blur(1px)]:backdrop-saturate-150"
      />
      {/* Desde lg, los lados miden lo mismo: la cápsula queda centrada en la página, no entre sus vecinos. */}
      <div className="flex h-14 items-center gap-2 px-4 whitespace-nowrap lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
        <Link href="/" className="mr-auto flex min-h-[44px] shrink-0 items-center">
          <KarroLogo decorative className="h-5 w-auto shrink-0 sm:h-6" />
          <span className="sr-only">KARRO</span>
        </Link>

        {/* Por debajo de lg solo se ve el botón, sin cápsula: es el mismo, para montar el modal una vez. */}
        <div className="hidden shrink-0 items-center sm:flex lg:rounded-full lg:border lg:border-white/10 lg:bg-white/[0.04] lg:p-0.5">
          <EnlacesSuperior />
          <span aria-hidden="true" className="mx-1.5 hidden h-5 w-px bg-white/15 lg:block" />
          <ModalConcesionarios
            nombreAccesible="KARRO para concesionarios"
            className={cn(
              "flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-bold text-fg hover:bg-white/10 lg:rounded-full lg:border-white/20 lg:bg-white/[0.07]",
              FOCO
            )}
          >
            <BadgeCheck size={16} className="hidden text-good lg:block" aria-hidden="true" />
            <span className="md:hidden lg:inline">Concesionarios</span>
            <span className="hidden md:inline lg:hidden">KARRO para concesionarios</span>
          </ModalConcesionarios>
        </div>

        <div className="flex min-w-0 lg:justify-end">
          {user ? (
            <MenuUsuario
              correo={user.email ?? ""}
              nombre={perfil?.nombre_publico ?? null}
              tipo={perfil?.tipo}
              verificado={concesionario?.verificado ?? false}
              avatar={urlImagen(perfil?.avatar_url, TRANSFORMACION_AVATAR_MINI)}
              banner={urlImagen(perfil?.banner_url, TRANSFORMACION_BANNER)}
            />
          ) : (
            <Link
              href="/login"
              className="flex min-h-[44px] shrink-0 items-center rounded-xl bg-brand px-4 text-sm font-bold text-black active:bg-brand-hover"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
