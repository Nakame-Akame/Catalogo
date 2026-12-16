"use client";

import { useMemo, useState } from "react";
import TarjetaSistema from "@/components/TarjetaSistema";
import { CATEGORIAS, type Sistema } from "@/lib/types";

type Item = Pick<Sistema, "id" | "slug" | "nombre" | "categoria" | "resumen" | "imagen_portada">;

const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Catalogo({ sistemas }: { sistemas: Item[] }) {
  const [categoria, setCategoria] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");

  const categorias = useMemo(
    () => ["Todos", ...CATEGORIAS.filter((c) => sistemas.some((s) => s.categoria === c))],
    [sistemas],
  );

  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return sistemas.filter(
      (s) =>
        (categoria === "Todos" || s.categoria === categoria) &&
        (!q || normalizar(`${s.nombre} ${s.resumen} ${s.categoria}`).includes(q)),
    );
  }, [sistemas, categoria, busqueda]);

  if (sistemas.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
        Pronto publicaremos nuestros sistemas. Mientras tanto, escríbenos por WhatsApp.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
          {categorias.map((c) => (
            <button key={c} type="button" onClick={() => setCategoria(c)} aria-pressed={c === categoria}
              className={`rounded-full border px-4 py-1.5 text-sm ${c === categoria
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-slate-300 bg-white hover:border-blue-700"}`}>
              {c}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="buscar" className="sr-only">Buscar sistemas</label>
          <input id="buscar" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar sistemas…" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 sm:w-64" />
        </div>
      </div>

      <p className="sr-only" role="status">{visibles.length} sistemas encontrados</p>

      {visibles.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
          No encontramos sistemas con ese filtro.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {visibles.map((s) => <TarjetaSistema key={s.id} s={s} />)}
        </div>
      )}
    </div>
  );
}
