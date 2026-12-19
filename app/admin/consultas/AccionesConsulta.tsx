"use client";

import { cambiarEstadoConsulta, eliminarConsulta } from "./actions";

type Estado = "pendiente" | "atendida" | "archivada";

export default function AccionesConsulta({ id, estado }: { id: string; estado: Estado }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {estado !== "atendida" && (
        <form action={cambiarEstadoConsulta.bind(null, id, "atendida")}>
          <button className="rounded-lg border border-green-300 px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-50">
            Marcar atendida
          </button>
        </form>
      )}
      {estado !== "pendiente" && (
        <form action={cambiarEstadoConsulta.bind(null, id, "pendiente")}>
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:border-blue-700">
            Volver a pendiente
          </button>
        </form>
      )}
      {estado !== "archivada" && (
        <form action={cambiarEstadoConsulta.bind(null, id, "archivada")}>
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:border-amber-600">
            Archivar
          </button>
        </form>
      )}
      <form
        action={eliminarConsulta.bind(null, id)}
        onSubmit={(e) => {
          if (!confirm("¿Eliminar esta consulta? Esta acción no se puede deshacer.")) e.preventDefault();
        }}
      >
        <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-red-700 hover:border-red-600">
          Eliminar
        </button>
      </form>
    </div>
  );
}
