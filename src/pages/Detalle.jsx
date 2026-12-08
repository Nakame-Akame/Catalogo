import FormularioConsulta from '../components/FormularioConsulta.jsx'
import { enlaceConsulta } from '../data/config.js'

export default function Detalle({ sistema }) {
  const { nombre, categoria, resumen, funciones, idealPara, capturas, video } = sistema

  return (
    <article className="py-10">
      <a href="#/" className="text-sm text-blue-700 hover:underline">← Volver al catálogo</a>
      <p className="mt-6 text-sm text-slate-500">{categoria}</p>
      <h1 className="text-3xl font-bold">{nombre}</h1>
      <p className="mt-3 text-lg text-slate-600">{resumen}</p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-semibold">Funciones principales</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-600">
            {funciones.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </section>
        <section>
          <h2 className="font-semibold">Ideal para</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-600">
            {idealPara.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="font-semibold">Vista del sistema</h2>
        {video && <video src={video} controls className="mt-3 w-full rounded-xl" />}
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {capturas.map((c, i) => (
            <img key={c} src={c} alt={`${nombre}, captura ${i + 1}`} className="rounded-xl border border-slate-200" />
          ))}
        </div>
        {!video && capturas.length === 0 && (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            Pide una demostración por WhatsApp.
          </p>
        )}
      </section>

      <a href={enlaceConsulta(nombre)} target="_blank" rel="noreferrer"
         className="mt-10 inline-block rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800">
        Consultar por este sistema
      </a>

      <FormularioConsulta key={nombre} sistemaInicial={nombre} />
    </article>
  )
}
