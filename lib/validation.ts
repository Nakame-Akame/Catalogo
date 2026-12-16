import { z } from "zod";
import { CATEGORIAS } from "./types";
import { SLUG_REGEX } from "./slug";
import { embedDeVideo } from "./video";
import { esUrlDelBucket, MAX_GALERIA } from "./imagenes";

const urlHttp = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

const urlOpcional = (valida: (v: string) => boolean, mensaje: string) =>
  z
    .string()
    .trim()
    .max(500, "Es demasiado largo.")
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || valida(v), { error: mensaje });

export const sistemaSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre (mínimo 2 letras).").max(100, "Máximo 100 caracteres."),
  slug: z
    .string()
    .trim()
    .min(1, "El slug es obligatorio.")
    .max(80, "Máximo 80 caracteres.")
    .refine((v) => v === "" || SLUG_REGEX.test(v), {
      error: "Solo minúsculas, números y guiones (ej. sistema-de-inventario).",
    }),
  categoria: z.enum(CATEGORIAS, { error: "Elige una categoría." }),
  resumen: z.string().trim().min(10, "El resumen debe tener al menos 10 caracteres.").max(200, "Máximo 200 caracteres."),
  descripcion: z.string().trim().max(5000, "Máximo 5000 caracteres."),
  funciones: z
    .array(z.string().trim().max(120, "Cada función admite hasta 120 caracteres."))
    .transform((lista) => lista.filter(Boolean))
    .pipe(z.array(z.string()).max(15, "Máximo 15 funciones.")),
  imagen_portada: z
    .string()
    .nullable()
    .refine((v) => v === null || esUrlDelBucket(v), { error: "La portada no es válida." }),
  galeria: z
    .array(z.string().refine(esUrlDelBucket, { error: "Una imagen de la galería no es válida." }))
    .max(MAX_GALERIA, `Máximo ${MAX_GALERIA} imágenes en la galería.`),
  video_url: urlOpcional((v) => embedDeVideo(v) !== null, "Usa un enlace de YouTube o Vimeo (https)."),
  demo_url: urlOpcional(urlHttp, "Escribe una URL válida que empiece con http:// o https://."),
  publicado: z.boolean(),
});

export type SistemaInput = z.input<typeof sistemaSchema>;
export type SistemaDatos = z.output<typeof sistemaSchema>;

export type ResultadoGuardado =
  | { ok: true; slug: string }
  | { ok: false; error: string; campos?: Record<string, string[] | undefined> };

export const consultaSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(100, "Máximo 100 caracteres."),
  empresa: z
    .string()
    .trim()
    .max(100, "Máximo 100 caracteres.")
    .transform((v) => (v === "" ? null : v)),
  telefono: z
    .string()
    .trim()
    .min(6, "Escribe un teléfono o WhatsApp válido.")
    .max(30, "Teléfono demasiado largo.")
    .regex(/^[0-9+()\-\s.]+$/, "Usa solo números, espacios, + y guiones."),
  mensaje: z.string().trim().min(5, "Cuéntanos un poco más (mínimo 5 caracteres).").max(1000, "Máximo 1000 caracteres."),
  sistema_id: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.string().uuid().nullable()),
});

export type ConsultaDatos = z.output<typeof consultaSchema>;
