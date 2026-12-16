"use client";

import { cambiarPublicado, eliminarSistema } from "./actions";

export default function BotonesFila({ id, nombre, publicado }: { id: string; nombre: string; publicado: boolean }) {
  const boton = "rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:border-blue-700";
  return (
    <div className="flex flex-wrap gap-2">
      <form action={cambiarPublicado.bind(null, id, !publicado)}>
        <button className={boton}>{publicado ? "Pasar a borrador" : "Publicar"}</button>
      </form>
      <form
        action={eliminarSistema.bind(null, id)}
        onSubmit={(e) => {
          if (!confirm(`¿Eliminar "${nombre}"? También se borrarán sus imágenes y no se puede deshacer.`)) e.preventDefault();
        }}
      >
        <button className={boton + " hover:!border-red-600 hover:text-red-700"}>Eliminar</button>
      </form>
    </div>
  );
}
