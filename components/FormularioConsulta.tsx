"use client";

import { useActionState, useEffect } from "react";
import Script from "next/script";
import Campo, { estiloCampo } from "@/components/Campo";
import Aviso from "@/components/Aviso";
import { enviarConsulta, type ConsultaState } from "@/app/(sitio)/actions";

declare global {
  interface Window {
    turnstile?: { reset: () => void };
  }
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function FormularioConsulta({ sistemaId, sistemaNombre }: { sistemaId?: string; sistemaNombre?: string }) {
  const [estado, accion, pendiente] = useActionState<ConsultaState, FormData>(enviarConsulta, {});

  // El token de Turnstile es de un solo uso: se renueva después de cada envío.
  useEffect(() => {
    if (estado.ok || estado.error) window.turnstile?.reset();
  }, [estado]);

  if (estado.ok) {
    return (
      <div id="consulta" className="my-12">
        <Aviso tipo="exito">¡Gracias! Recibimos tu consulta y te responderemos pronto.</Aviso>
      </div>
    );
  }

  const v = estado.valores ?? {};
  const e = estado.campos ?? {};

  return (
    <form id="consulta" action={accion} className="mx-auto my-12 max-w-xl space-y-4 scroll-mt-4">
      <h2 className="text-xl font-semibold">{sistemaNombre ? `Consulta sobre ${sistemaNombre}` : "Envíanos tu consulta"}</h2>

      <input type="hidden" name="sistema_id" value={sistemaId ?? ""} />

      {/* Honeypot: oculto para personas, tentador para bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>No llenar este campo
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Campo etiqueta="Nombre" htmlFor="c-nombre" errores={e.nombre}>
        <input id="c-nombre" name="nombre" required maxLength={100} autoComplete="name"
          defaultValue={v.nombre} className={estiloCampo} />
      </Campo>
      <Campo etiqueta="Empresa (opcional)" htmlFor="c-empresa" errores={e.empresa}>
        <input id="c-empresa" name="empresa" maxLength={100} autoComplete="organization"
          defaultValue={v.empresa} className={estiloCampo} />
      </Campo>
      <Campo etiqueta="Teléfono / WhatsApp" htmlFor="c-telefono" errores={e.telefono}>
        <input id="c-telefono" name="telefono" type="tel" required maxLength={30} autoComplete="tel"
          defaultValue={v.telefono} className={estiloCampo} />
      </Campo>
      <Campo etiqueta="Mensaje" htmlFor="c-mensaje" errores={e.mensaje}>
        <textarea id="c-mensaje" name="mensaje" rows={4} required maxLength={1000}
          defaultValue={v.mensaje} className={estiloCampo} />
      </Campo>

      {siteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" async defer />
          <div className="cf-turnstile" data-sitekey={siteKey} />
        </>
      )}

      <p className="text-sm text-slate-500">Usaremos tus datos solo para responder esta consulta.</p>

      {estado.error && <Aviso tipo="error">{estado.error}</Aviso>}

      <button disabled={pendiente}
        className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
        {pendiente ? "Enviando…" : "Enviar consulta"}
      </button>
    </form>
  );
}
