import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import type { Sistema } from "@/lib/types";
import Aviso from "@/components/Aviso";
import BotonesFila from "./BotonesFila";

const MENSAJES: Record<string, { tipo: "exito" | "error"; texto: string }> = {
  creado: { tipo: "exito", texto: "Sistema creado correctamente." },
  actualizado: { tipo: "exito", texto: "Cambios guardados correctamente." },
  eliminado: { tipo: "exito", texto: "Sistema eliminado." },
  publicado: { tipo: "exito", texto: "El sistema ahora está publicado." },
  borrador: { tipo: "exito", texto: "El sistema volvió a borrador." },
  error: { tipo: "error", texto: "No se pudo completar la acción. Inténtalo de nuevo." },
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const aviso = msg ? MENSAJES[msg] : undefined;

  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("sistemas").select("*").order("created_at", { ascending: false });
  const sistemas = (data ?? []) as Sistema[];

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Sistemas</h1>
        <Link href="/admin/nuevo" className="rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800">
          + Nuevo sistema
        </Link>
      </div>

      {aviso && <div className="mb-4"><Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso></div>}

      {error ? (
        <Aviso tipo="error">No se pudieron cargar los sistemas. Revisa la configuración de Supabase.</Aviso>
      ) : sistemas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
          Aún no hay sistemas. <Link href="/admin/nuevo" className="font-medium text-blue-700 hover:underline">Crea el primero</Link>.
        </div>
      ) : (
        <ul className="space-y-3">
          {sistemas.map((s) => (
            <li key={s.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {s.imagen_portada && (
                  <Image src={s.imagen_portada} alt={`Portada de ${s.nombre}`} fill sizes="128px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{s.nombre}</h2>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.publicado ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {s.publicado ? "Publicado" : "Borrador"}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{s.categoria} · /sistemas/{s.slug}</p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex gap-3 text-sm font-medium text-blue-700">
                  <Link href={`/admin/${s.id}/editar`} className="hover:underline">Editar</Link>
                  {s.publicado && <Link href={`/sistemas/${s.slug}`} className="hover:underline">Ver en el sitio</Link>}
                </div>
                <BotonesFila id={s.id} nombre={s.nombre} publicado={s.publicado} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
