"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { consultaSchema } from "@/lib/validation";

export type ConsultaState = {
  ok?: boolean;
  error?: string;
  campos?: Record<string, string[] | undefined>;
  valores?: Record<string, string>;
};

const CAMPOS = ["nombre", "empresa", "telefono", "mensaje", "sistema_id"] as const;

async function verificarTurnstile(token: string): Promise<boolean> {
  const secreto = process.env.TURNSTILE_SECRET_KEY;
  if (!secreto) return true; // Turnstile desactivado: solo honeypot.
  if (!token) return false;

  const h = await headers();
  const cuerpo = new URLSearchParams({ secret: secreto, response: token });
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) cuerpo.set("remoteip", ip);

  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: cuerpo,
      signal: AbortSignal.timeout(5000),
    });
    const json = (await r.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}

export async function enviarConsulta(_prev: ConsultaState, formData: FormData): Promise<ConsultaState> {
  const valores = Object.fromEntries(
    CAMPOS.map((c) => [c, typeof formData.get(c) === "string" ? (formData.get(c) as string) : ""]),
  );

  // Honeypot: un humano nunca ve este campo. Si viene lleno, se simula éxito y se descarta.
  if (String(formData.get("website") ?? "").trim() !== "") return { ok: true };

  if (!supabaseConfigurado) return { error: "El envío de consultas no está disponible por ahora.", valores };

  const r = consultaSchema.safeParse(valores);
  if (!r.success) {
    return { error: "Revisa los campos marcados.", campos: z.flattenError(r.error).fieldErrors, valores };
  }

  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verificarTurnstile(token))) {
    return { error: "No pudimos verificar que eres una persona. Inténtalo de nuevo.", valores };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("consultas").insert(r.data);
  if (error) {
    console.error("enviarConsulta:", error.message);
    return { error: "No se pudo enviar tu consulta. Inténtalo de nuevo o escríbenos por WhatsApp.", valores };
  }

  return { ok: true };
}
