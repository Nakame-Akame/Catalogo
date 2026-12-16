import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Acceso al panel</h1>
        <p className="mb-6 mt-1 text-sm text-slate-600">Solo para usuarios autorizados.</p>
        <LoginForm next={next ?? ""} />
      </div>
      <Link href="/" className="mt-4 text-center text-sm text-blue-700 hover:underline">
        ← Volver al catálogo
      </Link>
    </main>
  );
}
