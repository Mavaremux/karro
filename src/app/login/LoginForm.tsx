"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";
import { COOKIE_RETORNO, RUTA_CALLBACK, RUTA_NUEVA_CLAVE, mensajeErrorAuth } from "@/lib/auth";
import { CLAVE_MIN } from "@/lib/constants";
import { iniciarCooldown, useCooldown } from "@/lib/cooldown";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { accesoSchema, registroSchema, soloCorreoSchema } from "@/lib/validators";
import { CampoClave } from "./CampoClave";

export type Modo = "entrar" | "crear" | "recuperar" | "magico";
type ModoCorreo = Exclude<Modo, "entrar">;

interface LoginFormProps {
  /** Ruta interna, ya validada en el servidor. */
  destino: string;
  aviso: string | null;
  google: boolean;
  modoInicial: Modo;
  /** Sustituye la ayuda de "entrar" cuando el acceso se pide desde otra pantalla. */
  ayudaEntrar?: string;
}

const TEXTOS: Record<Modo, { titulo: string; ayuda: string; boton: string }> = {
  entrar: { titulo: "Entra a KARRO", ayuda: "Publica y administra tus autos.", boton: "Iniciar sesión" },
  crear: { titulo: "Crea tu cuenta", ayuda: "Te enviaremos un correo para verificarla.", boton: "Crear cuenta" },
  recuperar: {
    titulo: "Recupera tu contraseña",
    ayuda: "Te enviaremos un enlace para crear una nueva.",
    boton: "Enviar enlace",
  },
  magico: {
    titulo: "Entra con un enlace",
    ayuda: "Te lo enviamos al correo. No necesitas contraseña.",
    boton: "Enviar enlace",
  },
};

/** Condicionales a propósito: no confirman si el correo ya tenía cuenta. */
const ENVIADO: Record<ModoCorreo, string> = {
  crear:
    "Debes verificar tu correo antes de entrar. Abre el enlace que enviamos a esta dirección. Si ya tenías cuenta, no llegará nada: inicia sesión o recupera tu contraseña.",
  recuperar: "Si esta dirección tiene cuenta, recibirá un enlace para crear una contraseña nueva.",
  magico: "Enviamos un enlace de acceso a esta dirección.",
};

/**
 * El destino viaja en una cookie y no en la URL: Supabase compara redirectTo
 * con su lista de Redirect URLs y, si no coincide, manda a la raíz del sitio.
 */
function prepararRetorno(destino: string): string {
  document.cookie = `${COOKIE_RETORNO}=${encodeURIComponent(destino)}; path=${RUTA_CALLBACK}; max-age=3600; samesite=lax`;
  return `${window.location.origin}${RUTA_CALLBACK}`;
}

export function LoginForm({ destino, aviso, google, modoInicial, ayudaEntrar }: LoginFormProps) {
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [enviado, setEnviado] = useState<{ modo: ModoCorreo; correo: string } | null>(null);
  /** Correo con contraseña correcta pero sin verificar: habilita el reenvío. */
  const [sinVerificar, setSinVerificar] = useState<string | null>(null);
  /** Lo ya escrito: cada vista monta su propio formulario y no debe perderlo. */
  const [correoPrevio, setCorreoPrevio] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(aviso);
  const espera = useCooldown();

  const supabase = createClient();
  const textos = TEXTOS[modo];
  const bloqueado = cargando || (modo !== "entrar" && espera > 0);

  function cambiarModo(nuevo: Modo) {
    const campo = document.getElementById("correo") as HTMLInputElement | null;
    setCorreoPrevio(campo?.value ?? enviado?.correo ?? "");
    setModo(nuevo);
    setEnviado(null);
    setSinVerificar(null);
    setError(null);
  }

  /** Todo lo que envía un correo pasa por aquí: comparte espera, errores y pantalla final. */
  async function enviarCorreo(
    tipo: ModoCorreo,
    correo: string,
    pedir: () => Promise<{ error: { code?: string; status?: number } | null }>
  ) {
    if (cargando || espera > 0) return;
    setCargando(true);
    setError(null);
    const { error } = await pedir();
    setCargando(false);
    if (!error || error.status === 429) iniciarCooldown();
    // Una cuenta existente se responde igual que una nueva.
    if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
      setError(mensajeErrorAuth(error.code, error.status));
      return;
    }
    setSinVerificar(null);
    setEnviado({ modo: tipo, correo });
  }

  const reenviarVerificacion = (correo: string) =>
    enviarCorreo("crear", correo, () =>
      supabase.auth.resend({
        type: "signup",
        email: correo,
        options: { emailRedirectTo: prepararRetorno(destino) },
      })
    );

  const enviarRecuperacion = (correo: string) =>
    enviarCorreo("recuperar", correo, () =>
      supabase.auth.resetPasswordForEmail(correo, { redirectTo: prepararRetorno(RUTA_NUEVA_CLAVE) })
    );

  const enviarMagico = (correo: string) =>
    enviarCorreo("magico", correo, () =>
      supabase.auth.signInWithOtp({
        email: correo,
        options: { emailRedirectTo: prepararRetorno(destino) },
      })
    );

  const REENVIAR = { crear: reenviarVerificacion, recuperar: enviarRecuperacion, magico: enviarMagico };

  async function entrar(correo: string, clave: string) {
    setCargando(true);
    setError(null);
    setSinVerificar(null);
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave });
    if (error) {
      setCargando(false);
      if (error.code === "email_not_confirmed") setSinVerificar(correo);
      setError(mensajeErrorAuth(error.code, error.status));
      return;
    }
    // Carga completa: el Header y las rutas protegidas leen la sesión en el servidor.
    window.location.assign(destino);
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bloqueado) return;
    const campos = Object.fromEntries(new FormData(e.currentTarget));

    if (modo === "entrar") {
      const datos = accesoSchema.safeParse(campos);
      if (!datos.success) return setError(datos.error.issues[0].message);
      return entrar(datos.data.correo, datos.data.clave);
    }

    if (modo === "crear") {
      const datos = registroSchema.safeParse(campos);
      if (!datos.success) return setError(datos.error.issues[0].message);
      const { correo, clave } = datos.data;
      return enviarCorreo("crear", correo, () =>
        supabase.auth.signUp({
          email: correo,
          password: clave,
          options: { emailRedirectTo: prepararRetorno(destino) },
        })
      );
    }

    const datos = soloCorreoSchema.safeParse(campos);
    if (!datos.success) return setError(datos.error.issues[0].message);
    return REENVIAR[modo](datos.data.correo);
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

  const alerta = error && (
    <p role="alert" className="karro-char-in rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad [--dur:200ms]">
      {error}
    </p>
  );

  if (enviado) {
    return (
      <div key="enviado" className="flex flex-col gap-4">
        <MailCheck size={36} className="karro-focus-in text-brand [--dur:280ms]" aria-hidden="true" />
        <div role="status" className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-fg">
            <TextoEscrituraLimpia texto="Revisa tu correo" />
          </h1>
          <p className="font-bold break-all text-fg">{enviado.correo}</p>
          <p className="text-sm text-mute">{ENVIADO[enviado.modo]}</p>
          <p className="text-sm text-mute">
            Busca en la bandeja de entrada y en Spam, y ábrelo en este mismo navegador.
          </p>
        </div>
        {alerta}
        <div className="flex flex-col gap-4">
          <Button
            variant="secondary"
            className="tabular-nums"
            onClick={() => REENVIAR[enviado.modo](enviado.correo)}
            disabled={cargando || espera > 0}
          >
            {cargando ? "Enviando…" : espera > 0 ? `Reenviar en ${espera} s` : "Reenviar correo"}
          </Button>
          <Button variant="ghost" onClick={() => cambiarModo("entrar")}>
            Volver a iniciar sesión
          </Button>
        </div>
      </div>
    );
  }

  return (
    // La key del título reinicia su entrada al cambiar de modo. El selector no lleva: conserva el foco del teclado.
    <div key="formulario" className="flex flex-col gap-5">
      <div key={`titulo-${modo}`}>
        <h1 className="karro-focus-in text-2xl font-bold text-fg [--dur:280ms]">{textos.titulo}</h1>
        <p className="mt-1 text-sm text-mute">{(modo === "entrar" && ayudaEntrar) || textos.ayuda}</p>
      </div>

      {(modo === "entrar" || modo === "crear") && (
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-ink/60 p-1">
          {(["entrar", "crear"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={modo === m}
              onClick={() => cambiarModo(m)}
              className={cn(
                "min-h-[44px] rounded-lg text-sm font-bold transition-colors",
                modo === m ? "bg-card-2 text-fg" : "text-mute hover:text-fg"
              )}
            >
              {TEXTOS[m].boton}
            </button>
          ))}
        </div>
      )}

      {alerta}
      {sinVerificar && (
        <Button
          variant="secondary"
          className="tabular-nums"
          disabled={cargando || espera > 0}
          onClick={() => reenviarVerificacion(sinVerificar)}
        >
          {espera > 0 ? `Reenviar en ${espera} s` : "Reenviar correo de verificación"}
        </Button>
      )}

      {/* method="post": si se envía antes de cargar el JS, la contraseña no acaba en la URL. */}
      <form
        key={`form-${modo}`}
        method="post"
        noValidate
        onSubmit={enviar}
        className="flex flex-col gap-4"
      >
        <Input
          id="correo"
          name="correo"
          type="email"
          label="Correo electrónico"
          autoComplete="username"
          autoCapitalize="none"
          required
          placeholder="tu@correo.com"
          defaultValue={correoPrevio}
        />
        {modo === "entrar" && <CampoClave key="entrar" id="clave" label="Contraseña" />}
        {modo === "crear" && (
          <>
            <CampoClave key="crear" id="clave" label="Contraseña" nueva />
            <CampoClave id="confirmacion" label="Confirmar contraseña" nueva />
            <p className="-mt-2 text-xs text-mute">Mínimo {CLAVE_MIN} caracteres.</p>
          </>
        )}
        <Button type="submit" size="lg" className="tabular-nums" disabled={bloqueado}>
          {cargando
            ? "Un momento…"
            : modo !== "entrar" && espera > 0
              ? `Espera ${espera} s para otro correo`
              : textos.boton}
        </Button>
      </form>

      {google && (modo === "entrar" || modo === "crear") && (
        <Button variant="secondary" size="lg" onClick={handleGoogle} disabled={cargando} className="gap-2">
          <GoogleIcon />
          Continuar con Google
        </Button>
      )}

      <div key={`enlaces-${modo}`} className="flex flex-col items-start text-sm">
        {modo === "entrar" && (
          <>
            <EnlaceModo onClick={() => cambiarModo("recuperar")} destacado>
              ¿Olvidaste tu contraseña?
            </EnlaceModo>
            <EnlaceModo onClick={() => cambiarModo("magico")}>Entrar con enlace mágico</EnlaceModo>
          </>
        )}
        {(modo === "recuperar" || modo === "magico") && (
          <EnlaceModo onClick={() => cambiarModo("entrar")}>Volver a iniciar sesión</EnlaceModo>
        )}
      </div>
    </div>
  );
}

function EnlaceModo({
  onClick,
  destacado,
  children,
}: {
  onClick: () => void;
  destacado?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("min-h-[44px]", destacado ? "font-bold text-brand" : "text-mute hover:text-fg")}
    >
      {children}
    </button>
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
