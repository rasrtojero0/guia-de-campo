-- NOVEDADES: ejecutar en Supabase > SQL Editor, después de base-de-datos.sql. Se puede repetir sin problema.
create table if not exists public.guia_novedades(
  id bigint generated always as identity primary key,
  clave uuid not null unique,
  titulo text not null check(char_length(titulo) between 3 and 120),
  texto text not null check(char_length(texto) between 3 and 3000),
  ficha_id text,
  emergente boolean not null default true,
  activa boolean not null default true,
  autor uuid default auth.uid() references public.guia_perfiles(id) on delete set null,
  creado timestamptz not null default now());
create table if not exists public.guia_lecturas(
  novedad_id bigint not null references public.guia_novedades(id) on delete cascade,
  usuario uuid not null default auth.uid() references public.guia_perfiles(id) on delete cascade,
  leido_el timestamptz not null default now(),
  primary key(novedad_id,usuario));

-- Foto opcional, subida desde el panel
alter table public.guia_novedades add column if not exists imagen text
  check(imagen ~ '^https?://[^/ ]+/storage/v1/object/public/guia/[a-zA-Z0-9-]+[.]jpg$');

alter table public.guia_novedades enable row level security;
alter table public.guia_lecturas enable row level security;
revoke all on public.guia_novedades,public.guia_lecturas from anon,authenticated;
-- El texto enviado no se puede cambiar: así la lectura registrada corresponde a lo que se leyó.
-- La fecha de lectura la pone el servidor.
grant select, insert(clave,titulo,texto,ficha_id,emergente,imagen), update(activa) on public.guia_novedades to authenticated;
grant select, insert(novedad_id) on public.guia_lecturas to authenticated;

drop policy if exists leer on public.guia_novedades;
drop policy if exists crear on public.guia_novedades;
drop policy if exists retirar on public.guia_novedades;
drop policy if exists leer on public.guia_lecturas;
drop policy if exists crear on public.guia_lecturas;
create policy leer on public.guia_novedades for select to authenticated using((activa and public.guia_es_activo()) or public.guia_es_admin());
create policy crear on public.guia_novedades for insert to authenticated with check(public.guia_es_admin() and autor=(select auth.uid()));
create policy retirar on public.guia_novedades for update to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
create policy leer on public.guia_lecturas for select to authenticated using(usuario=(select auth.uid()) or public.guia_es_admin());
create policy crear on public.guia_lecturas for insert to authenticated with check(
  usuario=(select auth.uid()) and public.guia_es_activo()
  and exists(select 1 from public.guia_novedades n where n.id=novedad_id and n.activa));

-- Corrige la ficha de defectos si ya cargaste el contenido desde el panel
update public.guia_fichas set datos=replace(replace(datos::text,
  'Clausura con cepo o faja de seguridad numerada','Faja de clausura (en caso de clausura total, cepo)'),
  '"Sin riesgo inminente"','"Sin riesgo inminente", "Formulario 1022, con plazo de 90 días"')::jsonb
where id='defectos' and datos::text like '%Clausura con cepo o faja de seguridad numerada%';

notify pgrst, 'reload schema';
