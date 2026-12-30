import Link from "next/link";
import { KarroLogo } from "@/components/ui/KarroLogo";
import { getUsuario } from "@/lib/supabase/server";
import { ModalConcesionarios } from "./ModalConcesionarios";

const ENLACE = "flex min-h-[44px] items-center text-sm text-fg hover:text-brand";

export async function Footer() {
  const user = await getUsuario();
  const enlaces = [
    { href: "/", label: "Explorar" },
    { href: "/publicar", label: "Publicar" },
    { href: "/mis-autos", label: "Mis autos" },
    user ? { href: "/perfil", label: "Mi perfil" } : { href: "/login", label: "Iniciar sesión" },
    { href: "/terminos", label: "Términos" },
    { href: "/privacidad", label: "Privacidad" },
  ];

  return (
    // El padding inferior deja libre la BottomNav, que desde lg no existe y mide 0.
    <footer className="border-t border-line pb-[calc(var(--nav-alto)+1.5rem)]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-8">
        <div className="flex flex-col gap-6 md:flex-row md:justify-between">
          <div>
            <KarroLogo className="h-6 w-auto" />
            <p className="mt-2 text-sm text-mute">Directo entre comprador y vendedor en Venezuela.</p>
          </div>
          <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-8 sm:flex sm:flex-wrap sm:gap-x-6">
            {enlaces.map(({ href, label }) => (
              <Link key={href} href={href} className={ENLACE}>
                {label}
              </Link>
            ))}
            <ModalConcesionarios className={`${ENLACE} col-span-2 text-left`}>
              KARRO para concesionarios
            </ModalConcesionarios>
          </nav>
        </div>
        <p className="max-w-2xl text-xs text-mute">
          KARRO no procesa pagos ni intermediación financiera. Verifica siempre el vehículo y su
          documentación en persona.
        </p>
        <p className="text-xs text-mute">© 2026 KARRO · Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
