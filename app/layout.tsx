import type { Metadata } from "next";
import "./globals.css";

const nombreSitio = process.env.NEXT_PUBLIC_SITE_NAME || "Catálogo de Sistemas";

export const metadata: Metadata = {
  title: { default: nombreSitio, template: `%s | ${nombreSitio}` },
  description: "Catálogo de sistemas para negocios: inventario, OCR, ERP y facturación.",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
