-- GUÍA DE CAMPO: ejecutar completo, una sola vez, en Supabase > SQL Editor.
-- Usar un proyecto NUEVO: así los usuarios de la guía no comparten acceso con otras apps.

create table public.guia_perfiles(
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null check(char_length(nombre) between 2 and 80),
  email text not null,
  rol text not null default 'inspector' check(rol in('inspector','admin')),
  activo boolean not null default false,
  creado timestamptz not null default now());

create table public.guia_fichas(
  id text primary key check(id ~ '^[a-z0-9-]{2,60}$'),
  datos jsonb not null,
  orden int not null default 0,
  visible boolean not null default true,
  actualizado timestamptz not null default now());

create table public.guia_historial(
  id bigint generated always as identity primary key,
  ficha_id text not null, datos jsonb not null,
  autor uuid default auth.uid(), fecha timestamptz not null default now());

create table public.guia_codigos(
  codigo text primary key check(codigo ~ '^[0-9]{3,6}$'),
  descripcion text not null, grupo text not null);

create table public.guia_consultas(
  id bigint generated always as identity primary key,
  clave uuid not null unique,
  usuario uuid not null default auth.uid() references public.guia_perfiles(id) on delete cascade,
  ficha_id text, texto text not null check(char_length(texto) between 3 and 2000),
  estado text not null default 'pendiente' check(estado in('pendiente','respondida')),
  respuesta text, respondida_el timestamptz,
  creado timestamptz not null default now());

-- Quién es quién
create function public.guia_es_admin() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.guia_perfiles where id=(select auth.uid()) and rol='admin' and activo) $$;
create function public.guia_es_activo() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.guia_perfiles where id=(select auth.uid()) and activo) $$;

-- Guarda la versión anterior de cada ficha al modificarla o borrarla
create function public.guia_guardar_version() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' or old.datos is distinct from new.datos then
    insert into public.guia_historial(ficha_id,datos) values(old.id,old.datos);
  end if;
  if tg_op='DELETE' then return old; end if;
  new.actualizado=now(); return new;
end $$;
create trigger guia_version before update or delete on public.guia_fichas for each row execute function public.guia_guardar_version();

-- Permisos
alter table public.guia_perfiles enable row level security;
alter table public.guia_fichas enable row level security;
alter table public.guia_historial enable row level security;
alter table public.guia_codigos enable row level security;
alter table public.guia_consultas enable row level security;
revoke all on public.guia_perfiles,public.guia_fichas,public.guia_historial,public.guia_codigos,public.guia_consultas from anon,authenticated;
grant select on public.guia_fichas,public.guia_codigos to anon,authenticated;
grant insert,update,delete on public.guia_fichas,public.guia_codigos to authenticated;
grant select on public.guia_historial to authenticated;
grant select,insert,update on public.guia_perfiles to authenticated;
grant select,insert,update,delete on public.guia_consultas to authenticated;
grant execute on function public.guia_es_admin(),public.guia_es_activo() to anon,authenticated;

create policy leer on public.guia_fichas for select using(visible or public.guia_es_admin());
create policy crear on public.guia_fichas for insert to authenticated with check(public.guia_es_admin());
create policy editar on public.guia_fichas for update to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
create policy borrar on public.guia_fichas for delete to authenticated using(public.guia_es_admin());
create policy leer on public.guia_historial for select to authenticated using(public.guia_es_admin());
create policy leer on public.guia_codigos for select using(true);
create policy crear on public.guia_codigos for insert to authenticated with check(public.guia_es_admin());
create policy editar on public.guia_codigos for update to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
create policy borrar on public.guia_codigos for delete to authenticated using(public.guia_es_admin());
-- Cada persona crea su perfil, siempre como inspector y sin habilitar
create policy leer on public.guia_perfiles for select to authenticated using(id=(select auth.uid()) or public.guia_es_admin());
create policy crear on public.guia_perfiles for insert to authenticated
  with check(id=(select auth.uid()) and rol='inspector' and not activo and email=(select auth.jwt()->>'email'));
create policy editar on public.guia_perfiles for update to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
-- Cada inspector ve solo sus consultas
create policy leer on public.guia_consultas for select to authenticated using(usuario=(select auth.uid()) or public.guia_es_admin());
create policy crear on public.guia_consultas for insert to authenticated
  with check(usuario=(select auth.uid()) and public.guia_es_activo() and estado='pendiente' and respuesta is null and respondida_el is null);
create policy editar on public.guia_consultas for update to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
create policy borrar on public.guia_consultas for delete to authenticated using(public.guia_es_admin());

-- Fotos que se suben desde el panel (lectura pública)
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('guia','guia',true,3145728,array['image/jpeg']) on conflict(id) do nothing;
create policy guia_subir on storage.objects for insert to authenticated with check(bucket_id='guia' and public.guia_es_admin());
