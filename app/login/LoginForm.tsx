"use client";

import { useActionState } from "react";
import { iniciarSesion, type LoginState } from "./actions";

const campo = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";

export default function LoginForm({ next }: { next: string }) {
  const [estado, accion, pendiente] = useActionState<LoginState, FormData>(iniciarSesion, {});

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-medium">
        Correo
        <input name="email" type="email" autoComplete="username" required defaultValue={estado.email} className={campo} />
      </label>
      <label className="block text-sm font-medium">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required className={campo} />
      </label>
      {estado.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.error}
        </p>
      )}
      <button
        disabled={pendiente}
        className="w-full rounded-lg bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {pendiente ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
