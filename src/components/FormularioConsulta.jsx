import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { sistemas } from '../data/sistemas.js'

const campo = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2'

export default function FormularioConsulta({ sistemaInicial = 'Otro' }) {
  const [estado, setEstado] = useState('listo')

  if (!supabase) return null

  async function enviar(e) {
    e.preventDefault()
    const formulario = e.currentTarget
    setEstado('enviando')
    const { error } = await supabase.from('consultas').insert(Object.fromEntries(new FormData(formulario)))
    if (!error) formulario.reset()
    setEstado(error ? 'error' : 'enviado')
  }

  return (
    <form onSubmit={enviar} className="mx-auto my-12 max-w-xl space-y-4">
      <h2 className="text-xl font-semibold">Envíanos tu consulta</h2>
      <label className="block">Nombre
        <input name="nombre" required minLength={2} maxLength={80} className={campo} />
      </label>
      <label className="block">Celular o correo
        <input name="contacto" required minLength={6} maxLength={120} className={campo} />
      </label>
      <label className="block">Sistema de interés
        <select name="sistema" defaultValue={sistemaInicial} className={campo}>
          {sistemas.map((s) => <option key={s.id}>{s.nombre}</option>)}
          <option>Otro</option>
        </select>
      </label>
      <label className="block">Mensaje
        <textarea name="mensaje" required minLength={5} maxLength={1000} rows={4} className={campo} />
      </label>
      <p className="text-sm text-slate-500">Usaremos tus datos solo para responder esta consulta.</p>
      <button disabled={estado === 'enviando'}
        className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
        {estado === 'enviando' ? 'Enviando…' : 'Enviar consulta'}
      </button>
      <p role="status">
        {estado === 'enviado' && 'Consulta enviada. Te responderemos pronto.'}
        {estado === 'error' && 'No se pudo enviar. Inténtalo de nuevo o escríbenos por WhatsApp.'}
      </p>
    </form>
  )
}
