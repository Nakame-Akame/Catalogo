"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { BUCKET, rutaDesdeUrl } from "@/lib/imagenes";
import { sistemaSchema, type ResultadoGuardado } from "@/lib/validation";
import type { Sistema } from "@/lib/types";
import { z } from "zod";

const uuid = z.string().uuid();

function archivosDe(s: Pick<Sistema, "imagen_portada" | "galeria">): string[] {
  return [s.imagen_portada, ...s.galeria]
    .filter((u): u is string => Boolean(u))
    .map(rutaDesdeUrl)
    .filter((r): r is string => Boolean(r));
}

function refrescar(slug?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/sistemas/${slug}`);
}

export async function guardarSistema(id: string | null, entrada: unknown): Promise<ResultadoGuardado> {
  const { supabase } = await requireUser();

  if (id !== null && !uuid.safeParse(id).success) return { ok: false, error: "Sistema no válido." };

  const r = sistemaSchema.safeParse(entrada);
  if (!r.success) {
    return {
      ok: false,
      error: "Revisa los campos marcados en el formulario.",
      campos: z.flattenError(r.error).fieldErrors,
    };
  }
  const datos = r.data;

  let anterior: Sistema | null = null;
  if (id) {
    const { data, error } = await supabase.from("sistemas").select("*").eq("id", id).maybeSingle();
    if (error || !data) return { ok: false, error: "No se encontró el sistema a editar." };
    anterior = data as Sistema;
  }

  const consulta = id
    ? supabase.from("sistemas").update(datos).eq("id", id)
    : supabase.from("sistemas").insert(datos);
  const { error } = await consulta;

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "Ya existe un sistema con ese slug.", campos: { slug: ["Ese slug ya está en uso."] } };
    }
    console.error("guardarSistema:", error.message);
    return { ok: false, error: "No se pudo guardar. Inténtalo de nuevo." };
  }

  // Borra del Storage las imágenes que ya no se usan (best-effort).
  if (anterior) {
    const siguen = new Set(archivosDe(datos));
    const huerfanas = archivosDe(anterior).filter((ruta) => !siguen.has(ruta));
    if (huerfanas.length) await supabase.storage.from(BUCKET).remove(huerfanas);
    if (anterior.slug !== datos.slug) revalidatePath(`/sistemas/${anterior.slug}`);
  }

  refrescar(datos.slug);
  return { ok: true, slug: datos.slug };
}

export async function eliminarSistema(id: string) {
  const { supabase } = await requireUser();
  if (!uuid.safeParse(id).success) redirect("/admin?msg=error");

  const { data } = await supabase.from("sistemas").select("*").eq("id", id).maybeSingle();
  if (!data) redirect("/admin?msg=error");

  const { error } = await supabase.from("sistemas").delete().eq("id", id);
  if (error) {
    console.error("eliminarSistema:", error.message);
    redirect("/admin?msg=error");
  }

  const rutas = archivosDe(data as Sistema);
  if (rutas.length) await supabase.storage.from(BUCKET).remove(rutas);

  refrescar((data as Sistema).slug);
  redirect("/admin?msg=eliminado");
}

export async function cambiarPublicado(id: string, publicar: boolean) {
  const { supabase } = await requireUser();
  if (!uuid.safeParse(id).success) redirect("/admin?msg=error");

  const { data, error } = await supabase
    .from("sistemas")
    .update({ publicado: publicar })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error || !data) redirect("/admin?msg=error");

  refrescar(data.slug);
  redirect(`/admin?msg=${publicar ? "publicado" : "borrador"}`);
}
