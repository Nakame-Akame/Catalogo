import { enlaceConsulta } from '../data/config.js'

export default function TarjetaSistema({ id, nombre, categoria, resumen }) {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
      <span className="text-sm text-slate-500">{categoria}</span>
      <h3 className="mt-1 text-lg font-semibold">{nombre}</h3>
      <p className="mt-2 text-slate-600">{resumen}</p>
      <div className="mt-auto flex gap-5 pt-6 font-medium text-blue-700">
        <a href={`#/sistema/${id}`} className="hover:underline">Ver detalle</a>
        <a href={enlaceConsulta(nombre)} target="_blank" rel="noreferrer" className="hover:underline">
          Consultar →
        </a>
      </div>
    </article>
  )
}
