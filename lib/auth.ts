import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";

// Segunda barrera en servidor (además del proxy). Siempre getUser(), nunca getSession().
export async function requireUser() {
  if (!supabaseConfigurado) redirect("/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}
