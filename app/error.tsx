"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main role="alert" className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold">Ocurrió un error inesperado</h1>
      <p className="mt-2 text-slate-600">Puedes intentar cargar la página nuevamente.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-blue-700 px-5 py-2.5 font-medium text-white">
        Reintentar
      </button>
    </main>
  );
}
