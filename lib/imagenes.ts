export const BUCKET = "sistemas-media";
export const MAX_BYTES = 5 * 1024 * 1024;
export const MAX_GALERIA = 10;

export const TIPOS_IMAGEN = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;
export type TipoImagen = keyof typeof TIPOS_IMAGEN;

// Detecta el tipo real por los primeros bytes (no confía en el nombre ni en file.type).
export async function detectarTipoImagen(file: Blob): Promise<TipoImagen | null> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const ascii = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "image/webp";
  return null;
}

// Mensaje de error si el archivo no sirve; null si es válido.
export async function validarImagen(file: File): Promise<string | null> {
  if (file.size === 0) return `"${file.name}" está vacío.`;
  if (file.size > MAX_BYTES) return `"${file.name}" pesa más de 5 MB.`;
  if (!(await detectarTipoImagen(file))) return `"${file.name}" no es una imagen JPG, PNG o WebP válida.`;
  return null;
}

// Nombre único y sin caracteres raros: <uuid>-<nombre-saneado>.<ext según el tipo real>
export function nombreArchivoSeguro(nombreOriginal: string, tipo: TipoImagen): string {
  const base = nombreOriginal
    .replace(/\.[^.]*$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${crypto.randomUUID()}-${base || "imagen"}.${TIPOS_IMAGEN[tipo]}`;
}

export function prefijoPublico(): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
}

export function esUrlDelBucket(url: string): boolean {
  return url.startsWith(prefijoPublico()) && !url.slice(prefijoPublico().length).includes("..");
}

export function rutaDesdeUrl(url: string): string | null {
  return esUrlDelBucket(url) ? decodeURIComponent(url.slice(prefijoPublico().length)) : null;
}
