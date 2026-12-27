import Link from "next/link";
import { KarroLogo } from "@/components/ui/KarroLogo";
import { obtenerMiPerfil } from "@/lib/perfil";
import { getUsuario } from "@/lib/supabase/server";
import { obtenerConcesionario } from "@/lib/vendedores";
import { TRANSFORMACION_AVATAR_MINI, TRANSFORMACION_BANNER, urlImagen } from "@/lib/utils";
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
      <div className="flex h-14 items-center justify-between gap-3 px-4 whitespace-nowrap">
        <Link href="/" className="flex min-h-[44px] shrink-0 items-center">
          <KarroLogo decorative className="h-5 w-auto shrink-0 sm:h-6" />
          <span className="sr-only">KARRO</span>
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          <ModalConcesionarios className="hidden min-h-[44px] shrink-0 items-center rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-bold text-fg hover:bg-white/10 sm:inline-flex">
            <span className="md:hidden">Concesionarios</span>
            <span className="hidden md:inline">KARRO para concesionarios</span>
          </ModalConcesionarios>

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
