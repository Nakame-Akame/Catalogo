import Image from "next/image";
import Link from "next/link";
import type { Sistema } from "@/lib/types";

export default function TarjetaSistema({ s }: { s: Pick<Sistema, "slug" | "nombre" | "categoria" | "resumen" | "imagen_portada"> }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="relative aspect-video bg-gradient-to-br from-blue-50 to-slate-100">
        {s.imagen_portada ? (
          <Image src={s.imagen_portada} alt={`Portada de ${s.nombre}`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-5xl font-bold text-blue-200">
            {s.categoria.charAt(0)}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="text-sm text-slate-500">{s.categoria}</span>
        <h3 className="mt-1 text-lg font-semibold">{s.nombre}</h3>
        <p className="mt-2 text-slate-600">{s.resumen}</p>
        <Link href={`/sistemas/${s.slug}`}
          className="mt-auto self-start pt-5 font-medium text-blue-700 hover:underline">
          Ver detalle<span className="sr-only">: {s.nombre}</span> →
        </Link>
      </div>
    </article>
  );
}
