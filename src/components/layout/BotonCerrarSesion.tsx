"use client";

import { useActionState } from "react";
import { LogOut } from "lucide-react";
import { cerrarSesion } from "@/lib/auth-actions";
import { cn } from "@/lib/utils";

export function BotonCerrarSesion({ className }: { className?: string }) {
  const [error, accion, saliendo] = useActionState(cerrarSesion, null);

  return (
    <form action={accion} className="flex flex-col items-end">
      <button
        type="submit"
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
