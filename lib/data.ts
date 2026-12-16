import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";
import type { Sistema } from "@/lib/types";

export type Resultado<T> = { datos: T; error: boolean; sinConfig: boolean };

export async function listarPublicados(): Promise<Resultado<Sistema[]>> {
  if (!supabaseConfigurado) return { datos: [], error: false, sinConfig: true };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sistemas")
    .select("*")
    .eq("publicado", true)
    .order("created_at", { ascending: false });
  if (error) console.error("listarPublicados:", error.message);
  return { datos: (data ?? []) as Sistema[], error: Boolean(error), sinConfig: false };
}

// RLS garantiza que el público solo vea publicados; un usuario del panel también ve borradores (vista previa).
export const obtenerPorSlug = cache(async (slug: string): Promise<Resultado<Sistema | null>> => {
  if (!supabaseConfigurado) return { datos: null, error: false, sinConfig: true };
  const supabase = await createClient();
  const { data, error } = await supabase.from("sistemas").select("*").eq("slug", slug).maybeSingle();
  if (error) console.error("obtenerPorSlug:", error.message);
  return { datos: (data as Sistema | null) ?? null, error: Boolean(error), sinConfig: false };
});
