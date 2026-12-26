"use client";

import { useActionState } from "react";
import { LogOut } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { cerrarSesion } from "@/lib/auth-actions";
import { cn } from "@/lib/utils";

/** Sin red, la acción lanza: se muestra aquí en vez de romper toda la página. */
async function salir(): Promise<string | null> {
  try {
    return await cerrarSesion();
  } catch (err) {
    unstable_rethrow(err);
    return "Sin conexión. Reintenta.";
  }
}

export function BotonCerrarSesion({ className, role }: { className?: string; role?: "menuitem" }) {
  const [error, accion, saliendo] = useActionState(salir, null);

  return (
    <form action={accion} className="flex flex-col items-end">
      <button
        type="submit"
        role={role}
        disabled={saliendo}
        className={cn(
          "flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-line px-3 text-xs font-bold text-fg active:bg-card-2 disabled:opacity-50",
          className
        )}
      >
        <LogOut size={14} aria-hidden="true" />
        {saliendo ? "Saliendo…" : "Cerrar sesión"}
      </button>
      {error && (
        <span role="alert" className="text-[10px] text-bad">
          {error}
        </span>
      )}
    </form>
  );
}
