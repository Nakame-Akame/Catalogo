    -- =====================================================================
    -- Catálogo de sistemas: esquema completo. Ejecutar en Supabase > SQL Editor.
    -- Se puede volver a ejecutar sin romper nada (es idempotente).
    -- =====================================================================

    -- ---------- Tablas ----------
    create table if not exists public.sistemas (
      id uuid primary key default gen_random_uuid(),
      slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
      nombre text not null check (char_length(trim(nombre)) between 2 and 100),
      categoria text not null check (categoria in ('Inventario', 'OCR', 'ERP', 'Facturación', 'Otro')),
      resumen text not null check (char_length(trim(resumen)) between 10 and 200),
      descripcion text not null default '' check (char_length(descripcion) <= 5000),
      funciones text[] not null default '{}',
      imagen_portada text,
      galeria text[] not null default '{}',
      video_url text,
      demo_url text,
      publicado boolean not null default false,
      created_by uuid default auth.uid() references auth.users (id) on delete set null,
      created_at timestamptz not null default now()
    );

    create table if not exists public.consultas (
      id uuid primary key default gen_random_uuid(),
      sistema_id uuid references public.sistemas (id) on delete set null,
      nombre text not null check (char_length(trim(nombre)) between 2 and 100),
      empresa text check (empresa is null or char_length(empresa) <= 100),
      telefono text not null check (char_length(trim(telefono)) between 6 and 30),
      mensaje text not null check (char_length(trim(mensaje)) between 5 and 1000),
      created_at timestamptz not null default now()
    );

    alter table public.consultas
      add column if not exists estado text not null default 'pendiente'
      check (estado in ('pendiente', 'atendida', 'archivada'));

    create index if not exists consultas_created_at_idx on public.consultas (created_at desc);
    create index if not exists consultas_estado_created_at_idx on public.consultas (estado, created_at desc);
    create index if not exists sistemas_publicado_idx on public.sistemas (publicado, created_at desc);

    -- ---------- Row Level Security ----------
    alter table public.sistemas enable row level security;
    alter table public.consultas enable row level security;

    -- Permisos base: RLS decide qué filas; GRANT decide qué operaciones.
    revoke all on public.sistemas from anon, authenticated;
    revoke all on public.consultas from anon, authenticated;

    grant select on public.sistemas to anon;
    grant select, insert, update, delete on public.sistemas to authenticated;

    grant insert on public.consultas to anon;
    grant select, insert, update, delete on public.consultas to authenticated;

    -- sistemas: el público solo ve los publicados; los usuarios autenticados gestionan todo.
    drop policy if exists "sistemas_select_publicos" on public.sistemas;
    create policy "sistemas_select_publicos" on public.sistemas
      for select to anon using (publicado = true);

    drop policy if exists "sistemas_select_auth" on public.sistemas;
    create policy "sistemas_select_auth" on public.sistemas
      for select to authenticated using (true);

    drop policy if exists "sistemas_insert_auth" on public.sistemas;
    create policy "sistemas_insert_auth" on public.sistemas
      for insert to authenticated with check (true);

    drop policy if exists "sistemas_update_auth" on public.sistemas;
    create policy "sistemas_update_auth" on public.sistemas
      for update to authenticated using (true) with check (true);

    drop policy if exists "sistemas_delete_auth" on public.sistemas;
    create policy "sistemas_delete_auth" on public.sistemas
      for delete to authenticated using (true);

    -- consultas: cualquiera puede enviar; solo los usuarios autenticados las leen.
    drop policy if exists "consultas_insert_anon" on public.consultas;
    create policy "consultas_insert_anon" on public.consultas
      for insert to anon with check (true);

    drop policy if exists "consultas_insert_auth" on public.consultas;
    create policy "consultas_insert_auth" on public.consultas
      for insert to authenticated with check (true);

    drop policy if exists "consultas_select_auth" on public.consultas;
    create policy "consultas_select_auth" on public.consultas
      for select to authenticated using (true);

    drop policy if exists "consultas_update_auth" on public.consultas;
    create policy "consultas_update_auth" on public.consultas
      for update to authenticated using (true) with check (true);

    drop policy if exists "consultas_delete_auth" on public.consultas;
    create policy "consultas_delete_auth" on public.consultas
      for delete to authenticated using (true);

    -- ---------- Storage: bucket público "sistemas-media" ----------
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('sistemas-media', 'sistemas-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do update
      set public = excluded.public,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types;

    drop policy if exists "media_lectura_publica" on storage.objects;
    create policy "media_lectura_publica" on storage.objects
      for select to public using (bucket_id = 'sistemas-media');

    drop policy if exists "media_subida_auth" on storage.objects;
    create policy "media_subida_auth" on storage.objects
      for insert to authenticated with check (bucket_id = 'sistemas-media');

    drop policy if exists "media_actualiza_auth" on storage.objects;
    create policy "media_actualiza_auth" on storage.objects
      for update to authenticated using (bucket_id = 'sistemas-media') with check (bucket_id = 'sistemas-media');

    drop policy if exists "media_borrado_auth" on storage.objects;
    create policy "media_borrado_auth" on storage.objects
      for delete to authenticated using (bucket_id = 'sistemas-media');
