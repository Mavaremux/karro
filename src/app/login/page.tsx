import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rutaInterna } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar | KARRO",
};

const AVISOS: Record<string, string> = {
  auth: "El enlace venció o ya se usó. Pide uno nuevo.",
  navegador:
    "Abre el enlace en el mismo navegador donde lo pediste, o pide uno nuevo aquí.",
};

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
  const { error, next } = await searchParams;
  const destino = rutaInterna(next);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(destino);

  const aviso =
    typeof error === "string" ? (AVISOS[error] ?? AVISOS.auth) : null;

  return (
    <LoginForm destino={destino} aviso={aviso} google={await googleActivo()} />
  );
}
