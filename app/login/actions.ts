"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";

const esquema = z.object({
  email: z.string().trim().email("Escribe un correo válido."),
  password: z.string().min(1, "Escribe tu contraseña.").max(200),
});

export type LoginState = { error?: string };

// Solo se permite volver a rutas internas de /admin (evita redirecciones abiertas).
function destinoSeguro(next: FormDataEntryValue | null) {
  const valor = typeof next === "string" ? next : "";
  return /^\/admin(\/[A-Za-z0-9._~-]*)*$/.test(valor) ? valor : "/admin";
}

export async function iniciarSesion(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!supabaseConfigurado) {
    return { error: "Falta configurar Supabase (revisa el archivo .env.local)." };
  }

  const datos = esquema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(datos.data);
  if (error) return { error: "Correo o contraseña incorrectos." };

  redirect(destinoSeguro(formData.get("next")));
}

export async function cerrarSesion() {
  if (supabaseConfigurado) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
