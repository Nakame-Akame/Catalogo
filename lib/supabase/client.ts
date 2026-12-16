import { createBrowserClient } from "@supabase/ssr";

// Cliente para componentes de navegador. Solo usa la clave pública (anon).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
