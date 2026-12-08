-- Ejecutar una vez en Supabase > SQL Editor.
create table public.consultas (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  nombre text not null check (char_length(trim(nombre)) between 2 and 80),
  contacto text not null check (char_length(trim(contacto)) between 6 and 120),
  sistema text not null check (char_length(sistema) <= 80),
  mensaje text not null check (char_length(trim(mensaje)) between 5 and 1000)
);

alter table public.consultas enable row level security;

-- El público solo puede enviar: no puede leer, editar ni borrar.
revoke all on public.consultas from anon, authenticated;
grant insert (nombre, contacto, sistema, mensaje) on public.consultas to anon;

create policy "publico envia consultas" on public.consultas
  for insert to anon with check (true);
