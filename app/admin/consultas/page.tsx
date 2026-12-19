import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import type { Consulta } from "@/lib/types";
import Aviso from "@/components/Aviso";
import AccionesConsulta from "./AccionesConsulta";

export const metadata: Metadata = { title: "Consultas" };

const fecha = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });

const ESTADOS = {
  pendiente: "Pendiente",
  atendida: "Atendida",
  archivada: "Archivada",
} as const;

export default async function ConsultasPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("consultas")
    .select("id, sistema_id, nombre, empresa, telefono, mensaje, estado, created_at, sistemas(nombre, slug)")
    .order("created_at", { ascending: false })
    .limit(200);
  const consultas = (data ?? []) as unknown as Consulta[];

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Consultas recibidas</h1>
      {msg === "actualizada" && (
        <div className="mb-4"><Aviso tipo="exito">El estado de la consulta fue actualizado.</Aviso></div>
      )}
      {msg === "eliminada" && (
        <div className="mb-4"><Aviso tipo="exito">Consulta eliminada.</Aviso></div>
      )}
      {msg === "error" && (
        <div className="mb-4"><Aviso tipo="error">No se pudo completar la acción.</Aviso></div>
      )}

      {error ? (
        <Aviso tipo="error">No se pudieron cargar las consultas.</Aviso>
      ) : consultas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
          Todavía no llegó ninguna consulta.
        </div>
      ) : (
        <ul className="space-y-3">
          {consultas.map((c) => {
            const digitos = c.telefono.replace(/\D/g, "");
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-semibold">
                    {c.nombre}
                    {c.empresa && <span className="font-normal text-slate-500"> · {c.empresa}</span>}
                  </h2>
                  <time dateTime={c.created_at} className="text-sm text-slate-500">{fecha.format(new Date(c.created_at))}</time>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Interés:{" "}
                  {c.sistemas ? (
                    <Link href={`/sistemas/${c.sistemas.slug}`} className="text-blue-700 hover:underline">{c.sistemas.nombre}</Link>
                  ) : (
                    "Consulta general"
                  )}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-slate-700">{c.mensaje}</p>
                <p className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-blue-700">
                  <a href={`tel:${c.telefono.replace(/[^\d+]/g, "")}`} className="hover:underline">Llamar: {c.telefono}</a>
                  {digitos.length >= 8 && digitos.length <= 15 && (
                    <a href={`https://wa.me/${digitos}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Responder por WhatsApp
                    </a>
                  )}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    c.estado === "atendida"
                      ? "bg-green-100 text-green-800"
                      : c.estado === "archivada"
                        ? "bg-slate-200 text-slate-700"
                        : "bg-amber-100 text-amber-800"
                  }`}>
                    {ESTADOS[c.estado] ?? "Pendiente"}
                  </span>
                </div>
                <AccionesConsulta id={c.id} estado={c.estado ?? "pendiente"} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
