import Aviso from "@/components/Aviso";
import FormularioConsulta from "@/components/FormularioConsulta";
import { listarPublicados } from "@/lib/data";
import { enlaceWhatsApp } from "@/lib/site";
import Catalogo from "./Catalogo";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const { datos, error, sinConfig } = await listarPublicados();
  const wa = enlaceWhatsApp("Hola, quiero consultar por un sistema.");

  return (
    <>
      <section className="py-14 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Sistemas para hacer crecer tu negocio</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
          Revisa el catálogo, elige el que necesitas y envíanos tu consulta.
        </p>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer"
            className="mt-8 inline-block rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800">
            Consultar por WhatsApp
          </a>
        )}
      </section>

      <section id="catalogo" className="scroll-mt-4 pb-16">
        {sinConfig ? (
          <Aviso tipo="info">Falta configurar Supabase. Revisa el archivo .env.local (ver README).</Aviso>
        ) : error ? (
          <Aviso tipo="error">No pudimos cargar el catálogo en este momento. Inténtalo de nuevo en unos minutos.</Aviso>
        ) : (
          <Catalogo sistemas={datos} />
        )}
      </section>

      {!sinConfig && !error && <FormularioConsulta />}
    </>
  );
}
