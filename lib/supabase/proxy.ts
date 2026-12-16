import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAnonKey, supabaseConfigurado, supabaseUrl } from "./env";

// Refresca la sesión y protege /admin. La protección REAL de los datos es RLS;
// esto solo mejora la experiencia (redirige antes de renderizar).
export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const esAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  const redirigir = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    return NextResponse.redirect(url);
  };

  if (!supabaseConfigurado) {
    return esAdmin ? redirigir("/login") : NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser() valida el token con Supabase; getSession() no es confiable en servidor.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && esAdmin) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  if (user && pathname === "/login") return redirigir("/admin");

  return response;
}
