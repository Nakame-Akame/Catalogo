import Link from "next/link";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import { nombreSitio } from "@/lib/site";

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-bold">{nombreSitio}</Link>
          <Link href="/#catalogo" className="text-sm font-medium hover:underline">Catálogo</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4">{children}</main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {nombreSitio}
      </footer>
      <BotonWhatsApp />
    </div>
  );
}
