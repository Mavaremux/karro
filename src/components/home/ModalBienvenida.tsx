"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { KarroLogo } from "@/components/ui/KarroLogo";
import { Modal } from "@/components/ui/Modal";

const CLAVE = "karro_bienvenida_vista";
const oyentes = new Set<() => void>();
// En navegación privada sin localStorage, no reaparece hasta recargar.
let respaldo = false;

function vista(): boolean {
  try {
    return respaldo || localStorage.getItem(CLAVE) === "1";
  } catch {
    return respaldo;
  }
}

function marcarVista() {
  respaldo = true;
  try {
    localStorage.setItem(CLAVE, "1");
  } catch {}
  oyentes.forEach((avisar) => avisar());
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
  };
}

const PUNTOS = [
  "Publicación gratuita desde tu teléfono, sin comisiones.",
  "Contacto directo por WhatsApp con el dueño o concesionario.",
  "Edita tus anuncios y márcalos como vendidos cuando quieras.",
];

/** mostrarInicial lo decide el servidor: true solo si no hay sesión. */
export function ModalBienvenida({ mostrarInicial }: { mostrarInicial: boolean }) {
  // En el servidor cuenta como vista: nace cerrado y no hay desajuste de hidratación.
  const yaVista = useSyncExternalStore(suscribir, vista, () => true);

  return (
    <Modal abierto={mostrarInicial && !yaVista} onCerrar={marcarVista} titulo="Bienvenida a KARRO">
      <div className="flex items-center gap-3 pr-10">
        <KarroLogo className="h-5 w-auto shrink-0" />
        <p className="text-xs font-bold text-mute">Marketplace automotriz</p>
      </div>
      <h2 className="karro-focus-in mt-3 text-[1.75rem] leading-[1.1] font-bold tracking-tight">
        Compra y vende tu carro sin intermediarios.
      </h2>
      <p className="mt-3 text-sm text-mute">
        Publica gratis en minutos y habla directo con dueños o concesionarios reales en Venezuela.
      </p>
      <ul className="my-5 flex flex-col gap-3">
        {PUNTOS.map((p) => (
          <li key={p} className="flex gap-3 text-sm">
            <Check size={18} className="shrink-0 text-brand" aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <Link
          href="/login?modo=crear"
          onClick={marcarVista}
          className="flex min-h-[48px] items-center justify-center rounded-xl bg-brand font-bold text-black transition active:scale-[0.98] active:bg-brand-hover motion-reduce:transform-none"
        >
          Crear mi cuenta
        </Link>
        <Button variant="secondary" size="lg" onClick={marcarVista}>
          Explorar primero
        </Button>
      </div>
    </Modal>
  );
}
