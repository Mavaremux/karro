import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { COOKIE_RETORNO, RUTA_CALLBACK, rutaInterna } from "@/lib/auth";

/**
 * Maneja el callback de OAuth y magic link.
 * Supabase redirige aquí con ?code=... tras la autenticación.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const cookieStore = await cookies();
  const next = rutaInterna(
    searchParams.get("next") ?? cookieStore.get(COOKIE_RETORNO)?.value
  );

  let motivo = "auth";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      cookieStore.delete({ name: COOKIE_RETORNO, path: RUTA_CALLBACK });
      return NextResponse.redirect(`${origin}${next}`);
    }
    // El verificador vive en una cookie del navegador que pidió el enlace.
    if (error.code === "pkce_code_verifier_not_found") motivo = "navegador";
  }

  // /login conserva el destino y, si ya hay sesión, sigue de largo.
  const login = new URL("/login", origin);
  login.searchParams.set("error", motivo);
  if (next !== "/") login.searchParams.set("next", next);
  return NextResponse.redirect(login);
}
