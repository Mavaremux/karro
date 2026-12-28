import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Components no pueden escribir cookies directamente;
            // proxy.ts se encarga de refrescar la sesión.
          }
        },
      },
    }
  );
}

/** Lee de Supabase si Google está activado, para no mostrar un botón que falla. */
export async function googleActivo(): Promise<boolean> {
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

/**
 * Usuario verificado contra Supabase Auth (nunca getSession() en el servidor).
 * cache() evita repetir la llamada entre layout y página en un mismo request.
 */
export const getUsuario = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
