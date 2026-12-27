import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { redirect } from "next/navigation";
import { KeyRound, MessageCircle, Smartphone } from "lucide-react";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";
import { rutaInterna } from "@/lib/auth";
import { getUsuario } from "@/lib/supabase/server";
import { LoginForm, type Modo } from "./LoginForm";
import { NuevaClaveForm } from "./NuevaClaveForm";

export const metadata: Metadata = {
  title: "Entrar | KARRO",
};

const AVISOS: Record<string, string> = {
  auth: "El enlace venció o ya se usó. Pide uno nuevo.",
  navegador:
    "Si acabas de crear tu cuenta, tu correo ya quedó verificado: entra con tu contraseña. Si pediste un enlace para entrar o recuperar la contraseña, ábrelo en el mismo navegador donde lo pediste.",
  clave: "Para crear una contraseña nueva, pide otro enlace.",
};

const CONFIANZA = [
  { icon: MessageCircle, texto: "Los compradores te escriben directo a tu WhatsApp." },
  { icon: Smartphone, texto: "Publicas desde el celular en 3 pasos." },
  { icon: KeyRound, texto: "Tu correo es privado: no aparece en tus anuncios." },
];

/** Lee de Supabase si Google está activado, para no mostrar un botón que falla. */
async function googleActivo(): Promise<boolean> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`,
      {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return false;
    const ajustes = await res.json();
    return ajustes?.external?.google === true;
  } catch {
    return false;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
}) {
  const { error, next, modo } = await searchParams;
  const destino = rutaInterna(next);
  const nuevaClave = modo === "nueva-clave";

  const user = await getUsuario();
  if (user && !nuevaClave) redirect(destino);

  const codigo = nuevaClave ? "clave" : error;
  const aviso = typeof codigo === "string" ? (AVISOS[codigo] ?? AVISOS.auth) : null;
  const modoInicial: Modo = nuevaClave ? "recuperar" : modo === "crear" ? "crear" : "entrar";

  return (
    <div className="relative isolate min-h-[calc(100dvh-8.5rem)] overflow-hidden">
      <div aria-hidden="true" className="hero-cuadricula absolute inset-0 -z-10" />
      <div aria-hidden="true" className="hero-glow absolute -z-10" />

      <div className="mx-auto grid w-full max-w-md items-center gap-12 px-4 py-6 lg:min-h-[calc(100dvh-8.5rem)] lg:max-w-5xl lg:grid-cols-2 lg:py-10">
        <div className="hidden flex-col gap-8 lg:flex">
          <p className="text-5xl leading-[1.05] font-bold tracking-tight text-fg">
            <TextoEscrituraLimpia texto="Vende tu carro sin intermediarios." />
          </p>
          <ul className="flex flex-col gap-4">
            {CONFIANZA.map(({ icon: Icon, texto }, i) => (
              <li
                key={texto}
                style={{ "--dur": "300ms", "--delay": `${200 + i * 90}ms` } as CSSProperties}
                className="karro-char-in flex items-center gap-3 text-fg"
              >
                <Icon size={20} className="shrink-0 text-brand" aria-hidden="true" />
                {texto}
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md sm:p-7 lg:max-w-md lg:justify-self-end">
          {user ? (
            <NuevaClaveForm correo={user.email ?? ""} />
          ) : (
            <LoginForm
              destino={destino}
              aviso={aviso}
              google={await googleActivo()}
              modoInicial={modoInicial}
            />
          )}
        </div>
      </div>
    </div>
  );
}
