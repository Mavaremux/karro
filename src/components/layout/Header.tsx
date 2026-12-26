import Link from "next/link";
import { getUsuario } from "@/lib/supabase/server";
import { BotonCerrarSesion } from "./BotonCerrarSesion";

// Server Component: el estado de sesión llega resuelto en el HTML, sin parpadeos.
export async function Header() {
  const user = await getUsuario();
  const correo = user?.email ?? "";

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-line bg-ink px-4">
      <Link
        href="/"
        className="flex min-h-[44px] items-center text-xl font-bold tracking-tight"
      >
        <span className="text-fg">KAR</span>
        <span className="text-brand">RO</span>
      </Link>

      {user ? (
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <span
            className="flex min-w-0 items-center gap-1.5"
            title={`Sesión iniciada: ${correo}`}
          >
            <span
              aria-hidden="true"
              className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card-2 text-xs font-bold uppercase text-fg"
            >
              {correo.charAt(0) || "K"}
              <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink bg-good" />
            </span>
            <span className="truncate text-xs text-mute">
              <span className="sr-only">Sesión iniciada: </span>
              {correo.split("@")[0]}
            </span>
          </span>
          <Link
            href="/mis-autos"
            className="flex min-h-[44px] shrink-0 items-center px-1 text-xs font-bold text-brand"
          >
            Mis autos
          </Link>
          <BotonCerrarSesion className="shrink-0 px-2.5 whitespace-nowrap" />
        </div>
      ) : (
        <div className="flex flex-1 justify-end">
          <Link
            href="/login"
            className="flex min-h-[44px] items-center rounded-xl bg-brand px-4 text-sm font-bold text-black active:bg-brand-hover"
          >
            Iniciar sesión
          </Link>
        </div>
      )}
    </header>
  );
}
