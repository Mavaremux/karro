import Link from "next/link";
import { obtenerMiPerfil } from "@/lib/perfil";
import { getUsuario } from "@/lib/supabase/server";
import { TRANSFORMACION_AVATAR, TRANSFORMACION_BANNER, urlImagen } from "@/lib/utils";
import { MenuUsuario } from "./MenuUsuario";

// Server Component: el estado de sesión llega resuelto en el HTML, sin parpadeos.
export async function Header() {
  const user = await getUsuario();
  const perfil = await obtenerMiPerfil();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-line bg-ink px-4">
      <Link
        href="/"
        className="flex min-h-[44px] items-center text-xl font-bold tracking-tight"
      >
        <span className="text-fg">KAR</span>
        <span className="text-brand">RO</span>
      </Link>

      {user ? (
        <MenuUsuario
          correo={user.email ?? ""}
          nombre={perfil?.nombre_publico ?? null}
          avatar={urlImagen(perfil?.avatar_url, TRANSFORMACION_AVATAR)}
          banner={urlImagen(perfil?.banner_url, TRANSFORMACION_BANNER)}
        />
      ) : (
        <Link
          href="/login"
          className="flex min-h-[44px] items-center rounded-xl bg-brand px-4 text-sm font-bold text-black active:bg-brand-hover"
        >
          Iniciar sesión
        </Link>
      )}
    </header>
  );
}
