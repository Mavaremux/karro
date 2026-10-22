import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Maneja el callback de OAuth y magic link.
 * Supabase redirige aquí con ?code=... tras la autenticación.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // En caso de error redirige al login con mensaje
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
