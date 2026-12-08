import FormularioConsulta from '../components/FormularioConsulta.jsx'
import { useState } from 'react'
import TarjetaSistema from '../components/TarjetaSistema.jsx'
import { enlaceConsulta } from '../data/config.js'
import { sistemas } from '../data/sistemas.js'

const categorias = ['Todos', ...new Set(sistemas.map((s) => s.categoria))]

export default function Inicio() {
  const [categoria, setCategoria] = useState('Todos')
  const visibles = sistemas.filter((s) => categoria === 'Todos' || s.categoria === categoria)

  return (
    <>
      <section className="py-16 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Sistemas para hacer crecer tu negocio</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
          Revisa el catálogo, elige el que necesitas y consúltanos.
        </p>
        <a href={enlaceConsulta()} target="_blank" rel="noreferrer"
           className="mt-8 inline-block rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800">
          Consultar por WhatsApp
        </a>
      </section>

      <section className="pb-16">
        <div className="mb-6 flex flex-wrap gap-2">
          {categorias.map((c) => (
            <button key={c} type="button" onClick={() => setCategoria(c)} aria-pressed={c === categoria}
              className={`rounded-full border px-4 py-1.5 text-sm ${c === categoria
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-300 bg-white hover:border-blue-700'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {visibles.map((s) => <TarjetaSistema key={s.id} {...s} />)}
        </div>
      </section>

      <FormularioConsulta />
    </>
  )
}
