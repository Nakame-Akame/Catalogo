import TarjetaSistema from './components/TarjetaSistema.jsx'
import { MARCA, enlaceConsulta } from './data/config.js'
import { sistemas } from './data/sistemas.js'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <span className="text-xl font-bold">{MARCA}</span>
        <a href="#sistemas" className="text-sm font-medium hover:underline">Sistemas</a>
      </header>

      <main className="mx-auto max-w-5xl px-4">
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

        <section id="sistemas" className="grid gap-5 pb-16 sm:grid-cols-2">
          {sistemas.map((s) => <TarjetaSistema key={s.nombre} {...s} />)}
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {MARCA}
      </footer>
    </div>
  )
}
