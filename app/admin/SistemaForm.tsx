"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIAS, type Sistema } from "@/lib/types";
import { slugify } from "@/lib/slug";
import { sistemaSchema } from "@/lib/validation";
import {
  BUCKET,
  MAX_GALERIA,
  detectarTipoImagen,
  nombreArchivoSeguro,
  validarImagen,
} from "@/lib/imagenes";
import Campo, { estiloCampo } from "@/components/Campo";
import Aviso from "@/components/Aviso";
import { guardarSistema } from "./actions";

// Una imagen ya guardada (url) o una nueva pendiente de subir (file + preview local).
type Imagen = { key: string; url?: string; file?: File; preview: string };

const nuevaKey = () => crypto.randomUUID();
const desdeUrl = (url: string): Imagen => ({ key: nuevaKey(), url, preview: url });

export default function SistemaForm({ sistema }: { sistema?: Sistema }) {
  const router = useRouter();
  const [nombre, setNombre] = useState(sistema?.nombre ?? "");
  const [slug, setSlug] = useState(sistema?.slug ?? "");
  const [slugManual, setSlugManual] = useState(Boolean(sistema));
  const [categoria, setCategoria] = useState<string>(sistema?.categoria ?? "");
  const [resumen, setResumen] = useState(sistema?.resumen ?? "");
  const [descripcion, setDescripcion] = useState(sistema?.descripcion ?? "");
  const [funciones, setFunciones] = useState<{ key: string; texto: string }[]>(
    (sistema?.funciones.length ? sistema.funciones : [""]).map((texto) => ({ key: nuevaKey(), texto })),
  );
  const [portada, setPortada] = useState<Imagen | null>(sistema?.imagen_portada ? desdeUrl(sistema.imagen_portada) : null);
  const [galeria, setGaleria] = useState<Imagen[]>((sistema?.galeria ?? []).map(desdeUrl));
  const [videoUrl, setVideoUrl] = useState(sistema?.video_url ?? "");
  const [demoUrl, setDemoUrl] = useState(sistema?.demo_url ?? "");
  const [publicado, setPublicado] = useState(sistema?.publicado ?? false);

  const [errores, setErrores] = useState<Record<string, string[] | undefined>>({});
  const [errorImagen, setErrorImagen] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "error" | "exito"; texto: string } | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Libera las vistas previas locales al salir.
  const previews = useRef<string[]>([]);
  useEffect(() => {
    const lista = previews.current;
    return () => lista.forEach((p) => URL.revokeObjectURL(p));
  }, []);

  const crearPreview = (file: File) => {
    const p = URL.createObjectURL(file);
    previews.current.push(p);
    return p;
  };

  function alEscribirNombre(valor: string) {
    setNombre(valor);
    if (!slugManual) setSlug(slugify(valor));
  }

  async function elegirPortada(archivos: FileList | null) {
    const file = archivos?.[0];
    if (!file) return;
    const problema = await validarImagen(file);
    if (problema) return setErrorImagen(problema);
    setErrorImagen(null);
    setPortada({ key: nuevaKey(), file, preview: crearPreview(file) });
  }

  async function elegirGaleria(archivos: FileList | null) {
    if (!archivos?.length) return;
    const nuevas: Imagen[] = [];
    for (const file of Array.from(archivos)) {
      if (galeria.length + nuevas.length >= MAX_GALERIA) {
        return setErrorImagen(`Máximo ${MAX_GALERIA} imágenes en la galería.`);
      }
      const problema = await validarImagen(file);
      if (problema) {
        setErrorImagen(problema);
        break;
      }
      setErrorImagen(null);
      nuevas.push({ key: nuevaKey(), file, preview: crearPreview(file) });
    }
    if (nuevas.length) setGaleria((g) => [...g, ...nuevas]);
  }

  async function subir(img: Imagen, subidas: string[]): Promise<string> {
    if (img.url) return img.url;
    const file = img.file!;
    const tipo = (await detectarTipoImagen(file))!;
    const supabase = createClient();
    const ruta = nombreArchivoSeguro(file.name, tipo);
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(ruta, file, { contentType: tipo, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`No se pudo subir "${file.name}": ${error.message}`);
    subidas.push(ruta);
    return supabase.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMensaje(null);
    setErrores({});

    // 1) Validación en el cliente con los mismos campos (las imágenes aún no tienen URL).
    const parcial = sistemaSchema.omit({ imagen_portada: true, galeria: true }).safeParse({
      nombre, slug, categoria, resumen, descripcion,
      funciones: funciones.map((f) => f.texto),
      video_url: videoUrl, demo_url: demoUrl, publicado,
    });
    if (!parcial.success) {
      setErrores(z.flattenError(parcial.error).fieldErrors);
      setMensaje({ tipo: "error", texto: "Revisa los campos marcados en el formulario." });
      return;
    }

    setGuardando(true);
    const subidas: string[] = [];
    try {
      // 2) Sube las imágenes nuevas a Storage.
      const imagen_portada = portada ? await subir(portada, subidas) : null;
      const urlsGaleria: string[] = [];
      for (const img of galeria) urlsGaleria.push(await subir(img, subidas));

      // 3) El servidor vuelve a validar todo y guarda.
      const r = await guardarSistema(sistema?.id ?? null, {
        nombre, slug, categoria, resumen, descripcion,
        funciones: funciones.map((f) => f.texto),
        imagen_portada, galeria: urlsGaleria,
        video_url: videoUrl, demo_url: demoUrl, publicado,
      });

      if (!r.ok) {
        // Si falló, no dejamos archivos huérfanos en Storage.
        if (subidas.length) await createClient().storage.from(BUCKET).remove(subidas);
        setErrores(r.campos ?? {});
        setMensaje({ tipo: "error", texto: r.error });
        setGuardando(false);
        return;
      }
      router.push(`/admin?msg=${sistema ? "actualizado" : "creado"}`);
      router.refresh();
    } catch (err) {
      if (subidas.length) await createClient().storage.from(BUCKET).remove(subidas);
      setMensaje({ tipo: "error", texto: err instanceof Error ? err.message : "Ocurrió un error inesperado." });
      setGuardando(false);
    }
  }


  return (
    <form onSubmit={enviar} noValidate className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Nombre" htmlFor="nombre" errores={errores.nombre}>
          <input id="nombre" value={nombre} onChange={(e) => alEscribirNombre(e.target.value)} maxLength={100}
            className={estiloCampo} aria-invalid={Boolean(errores.nombre)} />
        </Campo>
        <Campo etiqueta="Slug (dirección de la página)" htmlFor="slug" errores={errores.slug}
          ayuda="Se genera desde el nombre; puedes editarlo.">
          <input id="slug" value={slug} maxLength={80} className={estiloCampo} aria-invalid={Boolean(errores.slug)}
            onChange={(e) => { setSlugManual(true); setSlug(e.target.value); }} />
        </Campo>
      </div>

      <Campo etiqueta="Categoría" htmlFor="categoria" errores={errores.categoria}>
        <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className={estiloCampo}>
          <option value="">Elige una categoría…</option>
          {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Campo>

      <Campo etiqueta="Resumen corto" htmlFor="resumen" errores={errores.resumen} ayuda={`${resumen.length}/200 caracteres`}>
        <textarea id="resumen" rows={2} value={resumen} maxLength={200} onChange={(e) => setResumen(e.target.value)}
          className={estiloCampo} aria-invalid={Boolean(errores.resumen)} />
      </Campo>

      <Campo etiqueta="Descripción larga" htmlFor="descripcion" errores={errores.descripcion}
        ayuda="Texto plano. Los saltos de línea se respetan.">
        <textarea id="descripcion" rows={6} value={descripcion} maxLength={5000}
          onChange={(e) => setDescripcion(e.target.value)} className={estiloCampo} />
      </Campo>

      <fieldset>
        <legend className="text-sm font-medium">Funciones principales</legend>
        <ul className="mt-2 space-y-2">
          {funciones.map((f, i) => (
            <li key={f.key} className="flex gap-2">
              <input aria-label={`Función ${i + 1}`} value={f.texto} maxLength={120}
                onChange={(e) => setFunciones((l) => l.map((x) => (x.key === f.key ? { ...x, texto: e.target.value } : x)))}
                className={estiloCampo + " !mt-0"} />
              <button type="button" aria-label={`Quitar función ${i + 1}`}
                onClick={() => setFunciones((l) => (l.length > 1 ? l.filter((x) => x.key !== f.key) : [{ ...f, texto: "" }]))}
                className="rounded-lg border border-slate-300 px-3 hover:border-red-600 hover:text-red-700">✕</button>
            </li>
          ))}
        </ul>
        {errores.funciones?.map((e) => <p key={e} role="alert" className="mt-1 text-sm text-red-700">{e}</p>)}
        <button type="button" disabled={funciones.length >= 15}
          onClick={() => setFunciones((l) => [...l, { key: nuevaKey(), texto: "" }])}
          className="mt-2 text-sm font-medium text-blue-700 hover:underline disabled:opacity-50">
          + Agregar función
        </button>
      </fieldset>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Imágenes (JPG, PNG o WebP, máx. 5 MB cada una)</h2>
        <p className="text-xs text-slate-500">Usa capturas con datos ficticios. No subas código ni datos reales de clientes.</p>

        <div>
          <label htmlFor="portada" className="block text-sm">Imagen de portada</label>
          <input id="portada" type="file" accept="image/jpeg,image/png,image/webp"
            onChange={(e) => { elegirPortada(e.target.files); e.target.value = ""; }} className="mt-1 text-sm" />
          {errores.imagen_portada?.map((e) => <p key={e} role="alert" className="text-sm text-red-700">{e}</p>)}
          {portada && (
            <div className="mt-2 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={portada.preview} alt="Vista previa de la portada" className="h-32 rounded-lg border border-slate-200 object-cover" />
              <button type="button" onClick={() => setPortada(null)} className="mt-1 block text-sm text-red-700 hover:underline">Quitar portada</button>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="galeria" className="block text-sm">Galería de capturas ({galeria.length}/{MAX_GALERIA})</label>
          <input id="galeria" type="file" multiple accept="image/jpeg,image/png,image/webp"
            onChange={(e) => { elegirGaleria(e.target.files); e.target.value = ""; }} className="mt-1 text-sm" />
          {errores.galeria?.map((e) => <p key={e} role="alert" className="text-sm text-red-700">{e}</p>)}
          {galeria.length > 0 && (
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {galeria.map((img, i) => (
                <li key={img.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.preview} alt={`Vista previa de la captura ${i + 1}`} className="h-24 w-full rounded-lg border border-slate-200 object-cover" />
                  <button type="button" onClick={() => setGaleria((g) => g.filter((x) => x.key !== img.key))}
                    className="text-sm text-red-700 hover:underline">Quitar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {errorImagen && <Aviso tipo="error">{errorImagen}</Aviso>}
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="URL de video (YouTube o Vimeo)" htmlFor="video" errores={errores.video_url}>
          <input id="video" type="url" inputMode="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…" className={estiloCampo} />
        </Campo>
        <Campo etiqueta="URL de demo (opcional)" htmlFor="demo" errores={errores.demo_url}>
          <input id="demo" type="url" inputMode="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)}
            placeholder="https://demo.ejemplo.com" className={estiloCampo} />
        </Campo>
      </div>

      <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <input type="checkbox" role="switch" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} className="h-5 w-5" />
        <span>
          <span className="block font-medium">{publicado ? "Publicado" : "Borrador"}</span>
          <span className="block text-sm text-slate-500">
            {publicado ? "Visible para todos en el catálogo." : "Solo lo ves tú en el panel."}
          </span>
        </span>
      </label>

      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}

      <div className="flex gap-3">
        <button disabled={guardando}
          className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
          {guardando ? "Guardando…" : sistema ? "Guardar cambios" : "Crear sistema"}
        </button>
        <button type="button" onClick={() => router.push("/admin")} disabled={guardando}
          className="rounded-lg border border-slate-300 px-6 py-3 hover:border-blue-700">Cancelar</button>
      </div>
    </form>
  );
}
