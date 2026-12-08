import { useEffect, useState } from 'react'
import Inicio from './pages/Inicio.jsx'
import Detalle from './pages/Detalle.jsx'
import { MARCA } from './data/config.js'
import { sistemas } from './data/sistemas.js'

export default function App() {
  const [ruta, setRuta] = useState(window.location.hash)

  useEffect(() => {
    const alCambiar = () => {
      setRuta(window.location.hash)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  const sistema = sistemas.find((s) => ruta === `#/sistema/${s.id}`)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="mx-auto w-full max-w-5xl px-4 py-5">
        <a href="#/" className="text-xl font-bold">{MARCA}</a>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4">
        {sistema ? <Detalle sistema={sistema} /> : <Inicio />}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {MARCA}
      </footer>
    </div>
  )
}
