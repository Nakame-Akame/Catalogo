# Catálogo de Sistemas

Catálogo público de sistemas de software (inventario, OCR, ERP, facturación, etc.) con un **panel privado** donde los usuarios autorizados suben y gestionan las fichas. Los visitantes pueden enviar consultas.

**Nunca se muestra ni se sube código fuente de los sistemas**: solo textos, capturas, video (YouTube/Vimeo) y una URL de demo.

- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Auth, Postgres con RLS, Storage) con `@supabase/ssr` · zod
- **Despliegue previsto:** Vercel
- **Idioma de la interfaz:** español

## Rutas

| Ruta | Acceso | Qué hace |
|---|---|---|
| `/` | público | Catálogo con filtro por categoría, buscador y formulario de consulta |
| `/sistemas/[slug]` | público | Detalle: descripción, funciones, galería, video, demo y formulario de consulta |
| `/login` | público | Ingreso con correo y contraseña (no existe registro) |
| `/admin` | privado | Listado de sistemas (publicado/borrador), editar, eliminar, publicar |
| `/admin/nuevo` | privado | Formulario de subida |
| `/admin/[id]/editar` | privado | Editar un sistema |
| `/admin/consultas` | privado | Consultas recibidas |

## 1. Configurar Supabase (paso a paso)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Abre **SQL Editor → New query**, pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql) y pulsa **Run**. Crea las tablas `sistemas` y `consultas`, las políticas RLS y el bucket público `sistemas-media`. Se puede volver a ejecutar sin problema.
3. *(Opcional)* Ejecuta [`supabase/seed.sql`](supabase/seed.sql) para tener 4 fichas de ejemplo **en borrador** (no se ven en el sitio hasta que las publiques).
4. Verifica en **Storage** que existe el bucket `sistemas-media` marcado como *Public*.
5. Copia las credenciales en **Project Settings → API**: la **Project URL** y la clave **anon** (o *publishable*). **No uses la `service_role`**: este proyecto no la necesita.

### Desactivar el registro de usuarios (obligatorio)

Las políticas dan acceso total a **cualquier usuario autenticado**. Por eso nadie debe poder crearse una cuenta solo:

1. Ve a **Authentication → Sign In / Providers** (en versiones anteriores: *Authentication → Settings*).
2. Desactiva **"Allow new users to sign up"**.
3. Comprueba que **"Allow anonymous sign-ins"** esté **desactivado** (los usuarios anónimos también cuentan como `authenticated`).

### Crear los 2 usuarios iniciales

1. **Authentication → Users → Add user → Create new user**.
2. Escribe el correo y una contraseña segura (mínimo 12 caracteres).
3. Marca **Auto Confirm User** y crea el usuario.
4. Repite para la segunda persona.

### Agregar más usuarios después

Repite el mismo procedimiento (Add user → Create new user → Auto Confirm User). Para quitar el acceso a alguien, bórralo en **Authentication → Users**. Si alguien olvida su contraseña, lo más simple es borrar ese usuario y crearlo de nuevo con una contraseña nueva (no hay pantalla de recuperación por correo).

## 2. Variables de entorno

Copia [`.env.example`](.env.example) como `.env.local` (este archivo está en `.gitignore`; nunca se sube):

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | Project URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave `anon` / *publishable* (pública por diseño; la protección real es RLS) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Código de país + número, solo dígitos (Perú: `519XXXXXXXX`). Sin número no se muestra el botón |
| `NEXT_PUBLIC_SITE_NAME` | No | Nombre de la marca en el encabezado y el título |
| `NEXT_PUBLIC_SITE_URL` | Para SEO | URL pública sin barra final, por ejemplo `https://tudominio.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No | Clave de sitio de Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | No | Clave secreta de Turnstile. **Solo servidor**, sin prefijo `NEXT_PUBLIC_` |

Las variables `NEXT_PUBLIC_*` se incorporan **al compilar**: si las cambias, vuelve a ejecutar el build o el despliegue.

## 3. Correr en local

Requiere Node.js 20.9 o superior.

```bash
npm install
cp .env.example .env.local   # y completa los valores
npm run dev                   # http://localhost:3000
```

Otros comandos: `npm run lint`, `npm run build`, `npm run start`.
Pruebas locales: `npm test`.

### Primer uso

1. Entra a `/login` con uno de los usuarios que creaste.
2. **Nuevo** → completa el formulario → deja **Borrador** o activa **Publicado**.
3. Las capturas deben tener **datos ficticios**. No subas código, claves ni datos reales de clientes.
4. Los sistemas publicados aparecen en `/`. Las consultas llegan a `/admin/consultas`.

## 4. Anti-spam (opcional: Cloudflare Turnstile)

El formulario de consulta siempre incluye un **campo honeypot** oculto. Para reforzarlo con Turnstile:

1. En el panel de Cloudflare: **Turnstile → Add widget** (agrega tu dominio y `localhost` para pruebas).
2. Copia la *Site key* a `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y la *Secret key* a `TURNSTILE_SECRET_KEY`. **Configura ambas**: el servidor solo exige el token si existe la clave secreta.
3. Vuelve a compilar. Sin estas variables, se usa solo el honeypot.

## 5. Desplegar en Vercel

1. Sube el repositorio a GitHub y, en [vercel.com](https://vercel.com), **Add New → Project** e importa el repositorio (Vercel detecta Next.js solo).
2. En **Environment Variables** agrega las variables de la sección 2 (al menos las dos de Supabase).
3. Pulsa **Deploy**.
4. Si usas un dominio propio, agrégalo en **Settings → Domains**. En Turnstile, añade ese dominio al widget.

Cada vez que cambies una variable de entorno, haz un **Redeploy**.

## 6. Seguridad

- **La protección real es RLS** en Postgres y en Storage (ver `supabase/schema.sql`). El proxy solo mejora la experiencia redirigiendo antes de renderizar.
  - `sistemas`: el público solo lee los `publicado = true`; los autenticados leen y escriben todo.
  - `consultas`: cualquiera puede insertar; solo los autenticados leen. Nadie anónimo puede editar ni borrar.
  - Storage: lectura pública; subir/editar/borrar solo autenticados. El bucket limita a 5 MB y a JPG/PNG/WebP.
- La `service_role` no se usa ni aparece en el código.
- En servidor se usa siempre `supabase.auth.getUser()` (nunca `getSession()`).
- Los textos se renderizan con React (escapados); no se usa `dangerouslySetInnerHTML`.
- Los videos solo se incrustan desde YouTube (`youtube-nocookie.com`) y Vimeo, con la URL validada por host exacto.
- Las URLs de imágenes se aceptan solo si pertenecen al bucket del proyecto; las URLs de demo solo `http(s)`.
- Imágenes: se valida el tipo **real** por los primeros bytes (no por el nombre), el tamaño, y se guardan con nombre saneado y único.
- Los formularios se validan con zod en cliente y servidor.
- Cabeceras básicas: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.

## 7. Estructura

```
app/
  (sitio)/            Sitio público (catálogo, detalle, acción de consultas)
  admin/              Panel privado (lista, formulario, consultas, acciones)
  login/              Ingreso y cierre de sesión
components/           Componentes compartidos
lib/
  supabase/           client.ts, server.ts y refresco de sesión para el proxy
  validation.ts       Esquemas zod (sistemas y consultas)
  imagenes.ts, video.ts, slug.ts, site.ts, data.ts
proxy.ts              Protege /admin y /login (en Next 16 reemplaza a middleware.ts)
supabase/             schema.sql y seed.sql
```

## 8. Decisiones y suposiciones

- **`proxy.ts` en lugar de `middleware.ts`:** en Next.js 16 `middleware.ts` está deprecado y se llama `proxy.ts`; la función es la misma.
- **Migración desde Vite:** el repositorio contenía un prototipo en Vite + JavaScript (módulos 1 a 3). Se reemplazó por Next.js en esta rama; el historial de `main` no se tocó. Las 4 fichas de ejemplo pasaron a `supabase/seed.sql`.
- **Subida de imágenes desde el navegador:** las imágenes van directo a Supabase Storage (con la sesión del usuario) y el servidor solo recibe las URLs. Así se evita el límite de ~4,5 MB por petición de Vercel. El servidor revalida todo y los límites del bucket se aplican en Supabase.
- **Sin archivos huérfanos:** si el guardado falla, se borran las imágenes recién subidas; al editar o eliminar, se borran las que ya no se usan.
- **Categorías fijas:** Inventario, OCR, ERP, Facturación, Otro (también en un `check` de la base de datos). Para agregar otra, edita `lib/types.ts` y el `check` en `schema.sql`.
- **Filtro y buscador del catálogo** se hacen en el navegador sobre los sistemas publicados (pensado para un catálogo de decenas de fichas, no miles).
- **Consultas por Server Action:** el envío pasa por el servidor para validar, revisar el honeypot y verificar Turnstile.
- **Vista previa de borradores:** un usuario con sesión puede abrir `/sistemas/[slug]` de un borrador; el público recibe 404.
- **Descripción en texto plano**, con saltos de línea respetados (sin HTML ni Markdown).
- **Galería:** máximo 10 imágenes; funciones: máximo 15.

## 9. Pendiente / ideas

- Límite de envíos por IP o por tiempo (rate limiting) para las consultas.
- Aviso por correo o WhatsApp cuando llegue una consulta nueva.
- Paginación en `/admin/consultas` (hoy muestra las últimas 200).
- Reordenar las imágenes de la galería.
- Cabecera `Content-Security-Policy` (requiere nonces por los scripts de Next.js y Turnstile).
- Imágenes subidas que el usuario abandona sin guardar si cierra la pestaña a mitad de la subida pueden quedar en Storage (se pueden borrar desde el panel de Supabase).
