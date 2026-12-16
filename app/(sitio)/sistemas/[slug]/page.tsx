import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Aviso from "@/components/Aviso";
import FormularioConsulta from "@/components/FormularioConsulta";
import { obtenerPorSlug } from "@/lib/data";
import { enlaceWhatsApp, urlHttpSegura } from "@/lib/site";
import { SLUG_REGEX } from "@/lib/slug";
import { embedDeVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!SLUG_REGEX.test(slug)) return { title: "Sistema no encontrado" };
  const { datos } = await obtenerPorSlug(slug);
  return datos ? { title: datos.nombre, description: datos.resumen } : { title: "Sistema no encontrado" };
}

export default async function DetallePage({ params }: Props) {
  const { slug } = await params;
  if (!SLUG_REGEX.test(slug)) notFound();

  const { datos: s, error, sinConfig } = await obtenerPorSlug(slug);
  if (sinConfig) return <div className="py-10"><Aviso tipo="info">Falta configurar Supabase (ver README).</Aviso></div>;
  if (error) return <div className="py-10"><Aviso tipo="error">No pudimos cargar este sistema. Inténtalo de nuevo.</Aviso></div>;
  if (!s) notFound();

  const video = s.video_url ? embedDeVideo(s.video_url) : null;
  const demo = urlHttpSegura(s.demo_url);
  const wa = enlaceWhatsApp(`Hola, me interesa el ${s.nombre}.`);

  return (
    <article className="py-8">
      <Link href="/#catalogo" className="text-sm text-blue-700 hover:underline">← Volver al catálogo</Link>

      {!s.publicado && (
        <div className="mt-4"><Aviso tipo="info">Borrador: solo tú puedes ver esta página (sesión del panel).</Aviso></div>
      )}

      <p className="mt-6 text-sm text-slate-500">{s.categoria}</p>
      <h1 className="text-3xl font-bold">{s.nombre}</h1>
      <p className="mt-3 text-lg text-slate-600">{s.resumen}</p>

      {s.imagen_portada && (
        <div className="relative mt-6 aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          <Image src={s.imagen_portada} alt={`Portada de ${s.nombre}`} fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        </div>
      )}

      {s.descripcion && <p className="mt-8 max-w-prose whitespace-pre-line text-slate-700">{s.descripcion}</p>}

      {s.funciones.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Funciones principales</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-600">
            {s.funciones.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </section>
      )}

      {video && (
        <section className="mt-10">
          <h2 className="font-semibold">Video</h2>
          <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-slate-200">
            <iframe src={video} title={`Video de ${s.nombre}`} loading="lazy" className="h-full w-full"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" />
          </div>
        </section>
      )}

      {s.galeria.length > 0 && (
        <section className="mt-10">
          <h2 className="font-semibold">Capturas</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {s.galeria.map((url, i) => (
              <li key={url} className="relative aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <Image src={url} alt={`${s.nombre}, captura ${i + 1}`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        {demo && (
          <a href={demo} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800">Ver demo</a>
        )}
        <a href="#consulta" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium hover:border-blue-700">
          Hacer una consulta
        </a>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium hover:border-green-600">
            Escribir por WhatsApp
          </a>
        )}
      </div>

      <FormularioConsulta sistemaId={s.id} sistemaNombre={s.nombre} />
    </article>
  );
}
