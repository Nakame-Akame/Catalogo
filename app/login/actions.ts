"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";

const esquema = z.object({
  email: z.string().trim().email("Escribe un correo válido."),
  password: z.string().min(1, "Escribe tu contraseña.").max(200),
});

export type LoginState = { error?: string; email?: string };

// Solo se permite volver a rutas internas de /admin (evita redirecciones abiertas).
function destinoSeguro(next: FormDataEntryValue | null) {
  const valor = typeof next === "string" ? next : "";
  return /^\/admin(\/[A-Za-z0-9._~-]*)*$/.test(valor) ? valor : "/admin";
}

export async function iniciarSesion(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const emailEscrito = typeof formData.get("email") === "string" ? (formData.get("email") as string) : "";

  if (!supabaseConfigurado) {
    return { error: "Falta configurar Supabase (revisa el archivo .env.local).", email: emailEscrito };
  }

  const datos = esquema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!datos.success) return { error: datos.error.issues[0].message, email: emailEscrito };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(datos.data);
  if (error) return { error: "Correo o contraseña incorrectos.", email: emailEscrito };

  redirect(destinoSeguro(formData.get("next")));
}

export async function cerrarSesion() {
  if (supabaseConfigurado) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
