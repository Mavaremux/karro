import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { RUTA_CALLBACK } from "@/lib/auth";

/**
 * Refresca la sesión de Supabase en cada request para que las cookies
 * no expiren silenciosamente (proxy.ts / middleware).
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Si redirectTo no está en las Redirect URLs, Supabase cae al Site URL y el
  // código llega a la raíz. Se reenvía al callback para completar el acceso.
  if (pathname === "/" && searchParams.has("code")) {
    const url = request.nextUrl.clone();
    url.pathname = RUTA_CALLBACK;
    return NextResponse.redirect(url);
  }

  // Aquí no se refresca: con una sesión vencida, getUser() borra también el
  // verificador PKCE que el callback necesita para canjear el código.
  if (pathname === RUTA_CALLBACK) return NextResponse.next({ request });

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          // Evita que una CDN guarde una respuesta con cookies de sesión.
          Object.entries(headers).forEach(([clave, valor]) =>
            supabaseResponse.headers.set(clave, valor)
          );
        },
      },
    }
  );

  // Refresca el token. No usar getSession() aquí: puede ser stale.
  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Excluye archivos estáticos y rutas internas de Next.js.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
