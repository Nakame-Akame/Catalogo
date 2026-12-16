import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold">Página no encontrada</h1>
      <p className="mt-2 text-slate-600">Es posible que el sistema ya no esté publicado.</p>
      <Link href="/" className="mt-6 font-medium text-blue-700 hover:underline">Volver al catálogo</Link>
    </main>
  );
}
