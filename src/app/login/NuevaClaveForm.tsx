"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { mensajeErrorAuth } from "@/lib/auth";
import { CLAVE_MIN } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { nuevaClaveSchema } from "@/lib/validators";
import { CampoClave } from "./CampoClave";

/** Último paso de la recuperación: el enlace del correo ya abrió la sesión. */
export function NuevaClaveForm({ correo }: { correo: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cargando) return;
    const datos = nuevaClaveSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!datos.success) return setError(datos.error.issues[0].message);

    setCargando(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: datos.data.clave });
    if (error) {
      setCargando(false);
      return setError(mensajeErrorAuth(error.code, error.status));
    }
    // Si alguien más tenía la cuenta abierta, pierde el acceso.
    await supabase.auth.signOut({ scope: "others" });
    router.replace("/perfil");
  }

  return (
    // method="post": si se envía antes de cargar el JS, la contraseña no acaba en la URL.
    <form method="post" onSubmit={guardar} className="flex flex-col gap-4">
      <div>
        <h1 className="karro-enter text-2xl font-bold text-fg [--enter-delay:50ms]">Crea tu contraseña nueva</h1>
        <p className="karro-enter mt-1 [--enter-delay:100ms] text-sm break-words text-mute">Para {correo}</p>
      </div>
      {/* Para que el gestor de contraseñas la asocie a la cuenta correcta. */}
      <input type="hidden" name="username" autoComplete="username" value={correo} readOnly />
      <CampoClave id="clave" label="Contraseña nueva" nueva />
      <CampoClave id="confirmacion" label="Confirmar contraseña" nueva />
      <p className="text-xs text-mute">Mínimo {CLAVE_MIN} caracteres.</p>
      {error && (
        <p role="alert" className="karro-enter-fast rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={cargando}>
        {cargando ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
