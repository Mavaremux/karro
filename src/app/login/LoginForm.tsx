"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { COOKIE_RETORNO, RUTA_CALLBACK, mensajeErrorAuth } from "@/lib/auth";
import { iniciarCooldown, useCooldown } from "@/lib/cooldown";
import { createClient } from "@/lib/supabase/client";

interface LoginFormProps {
  /** Ruta interna, ya validada en el servidor. */
  destino: string;
  aviso: string | null;
  google: boolean;
}

/**
 * El destino viaja en una cookie y no en la URL: Supabase compara redirectTo
 * con su lista de Redirect URLs y, si no coincide, manda a la raíz del sitio.
 */
function prepararRetorno(destino: string): string {
  document.cookie = `${COOKIE_RETORNO}=${encodeURIComponent(destino)}; path=${RUTA_CALLBACK}; max-age=3600; samesite=lax`;
  return `${window.location.origin}${RUTA_CALLBACK}`;
}

export function LoginForm({ destino, aviso, google }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(aviso);

  const espera = useCooldown();

  const supabase = createClient();

  async function enviarEnlace() {
    if (cargando || espera > 0) return;
    setCargando(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: prepararRetorno(destino) },
    });

    setCargando(false);
    if (!error || error.status === 429) iniciarCooldown();
    if (error) {
      setError(mensajeErrorAuth(error.code, error.status));
    } else {
      setEnviado(true);
    }
  }

  async function handleGoogle() {
    setCargando(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: prepararRetorno(destino) },
    });
    if (error) {
      setCargando(false);
      setError(mensajeErrorAuth(error.code, error.status));
    }
  }

  if (enviado) {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 px-6 py-16 text-center">
        <Mail size={36} className="text-brand" aria-hidden="true" />
        <h1 className="text-xl font-bold text-fg">Revisa tu correo</h1>
        <p className="text-sm text-mute">
          Enviamos un enlace a{" "}
          <span className="font-medium break-all text-fg">{email.trim()}</span>.
          Ábrelo en este mismo navegador para entrar.
        </p>
        {error && (
          <p role="alert" className="text-sm text-bad">
            {error}
          </p>
        )}
        <Button
          variant="secondary"
          className="tabular-nums"
          onClick={enviarEnlace}
          disabled={cargando || espera > 0}
        >
          {cargando ? "Enviando…" : espera > 0 ? `Reenviar en ${espera} s` : "Reenviar enlace"}
        </Button>
        <Button variant="ghost" onClick={() => setEnviado(false)}>
          Usar otro correo
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-6 py-12">
      <div>
        <h1 className="text-2xl font-bold text-fg">Entra a KARRO</h1>
        <p className="mt-1 text-sm text-mute">
          Te enviamos un enlace al correo. No necesitas contraseña.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad"
        >
          {error}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviarEnlace();
        }}
        className="flex flex-col gap-3"
      >
        <Input
          id="email"
          type="email"
          label="Correo electrónico"
          autoComplete="email"
          required
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" size="lg" className="tabular-nums" disabled={cargando || espera > 0}>
          {cargando ? "Enviando…" : espera > 0 ? `Pide otro enlace en ${espera} s` : "Enviar enlace"}
        </Button>
      </form>

      {google && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-line" />
            <span className="text-xs text-mute">o</span>
            <div className="h-px flex-1 bg-line" />
          </div>
          <Button
            variant="secondary"
            size="lg"
            onClick={handleGoogle}
            disabled={cargando}
            className="gap-2"
          >
            <GoogleIcon />
            Continuar con Google
          </Button>
        </>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}
