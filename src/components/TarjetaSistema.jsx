import { enlaceConsulta } from '../data/config.js'

export default function TarjetaSistema({ nombre, resumen, funciones }) {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-semibold">{nombre}</h3>
      <p className="mt-2 text-slate-600">{resumen}</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
        {funciones.map((f) => <li key={f}>{f}</li>)}
      </ul>
      <a href={enlaceConsulta(nombre)} target="_blank" rel="noreferrer"
         className="mt-auto pt-6 font-medium text-blue-700 hover:underline">
        Consultar →
      </a>
    </article>
  )
}
