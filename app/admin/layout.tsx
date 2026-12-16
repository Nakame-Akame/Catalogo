import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { cerrarSesion } from "@/app/login/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="font-bold">Panel</span>
          <nav aria-label="Administración" className="flex gap-4 text-sm font-medium">
            <Link href="/admin" className="hover:underline">Sistemas</Link>
            <Link href="/admin/nuevo" className="hover:underline">Nuevo</Link>
            <Link href="/admin/consultas" className="hover:underline">Consultas</Link>
            <Link href="/" className="text-slate-500 hover:underline">Ver sitio</Link>
          </nav>
          <form action={cerrarSesion} className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{user.email}</span>
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 hover:border-blue-700">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
