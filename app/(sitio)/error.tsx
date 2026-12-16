"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="my-16 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
      <p className="font-medium">No pudimos cargar esta página.</p>
      <button onClick={reset} className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm hover:bg-red-100">
        Reintentar
      </button>
    </div>
  );
}
