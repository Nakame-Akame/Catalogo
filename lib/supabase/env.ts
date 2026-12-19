export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function configuracionSupabaseValida(url?: string, key?: string): boolean {
  if (!url || !key) return false;
  try {
    const parsed = new URL(url);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export const supabaseConfigurado = configuracionSupabaseValida(supabaseUrl, supabaseAnonKey);
