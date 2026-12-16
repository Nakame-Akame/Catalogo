export const nombreSitio = process.env.NEXT_PUBLIC_SITE_NAME || "Catálogo de Sistemas";

// Solo dígitos, 8 a 15 (formato internacional sin "+"). Si no es válido, no se muestra el botón.
export function numeroWhatsApp(valor = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string | null {
  const digitos = (valor ?? "").replace(/\D/g, "");
  return /^\d{8,15}$/.test(digitos) ? digitos : null;
}

export function enlaceWhatsApp(texto: string, numero = numeroWhatsApp()): string | null {
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : null;
}

export function urlHttpSegura(valor: string | null): string | null {
  if (!valor) return null;
  try {
    const u = new URL(valor);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
