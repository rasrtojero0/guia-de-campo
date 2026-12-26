-- MÉTRICAS: ejecutar en Supabase > SQL Editor, después de novedades.sql. Se puede repetir sin problema.
-- Clasificación de cada consulta. Va aparte para que solo la vean los administradores.
create table if not exists public.guia_clasificacion(
  consulta_id bigint primary key references public.guia_consultas(id) on delete cascade,
  tema text check(char_length(tema)<=20),
  motivo text check(motivo in('falta','confusa','refuerzo','particular')),
  resuelto_el timestamptz);
-- Búsquedas sin resultado: cuántas veces por día, sin guardar quién las hizo.
create table if not exists public.guia_busquedas(
  dia date not null, texto text not null check(char_length(texto) between 3 and 60),
  veces int not null default 1, primary key(dia,texto));

alter table public.guia_clasificacion enable row level security;
alter table public.guia_busquedas enable row level security;
revoke all on public.guia_clasificacion,public.guia_busquedas from anon,authenticated;
grant select,insert,update on public.guia_clasificacion to authenticated;
grant select,delete on public.guia_busquedas to authenticated;
drop policy if exists admin on public.guia_clasificacion;
drop policy if exists admin on public.guia_busquedas;
create policy admin on public.guia_clasificacion for all to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());
create policy admin on public.guia_busquedas for all to authenticated using(public.guia_es_admin()) with check(public.guia_es_admin());

-- Única forma de anotar una búsqueda. Descarta correos y números largos, y limita la cantidad por día.
create or replace function public.guia_anotar_busqueda(t text) returns void language plpgsql security definer set search_path='' as $$
declare hoy date:=(now() at time zone 'America/Argentina/Buenos_Aires')::date;
        x text:=btrim(left(btrim(regexp_replace(lower(coalesce(t,'')),'\s+',' ','g')),60));
begin
  if char_length(x)<3 or x ~ '@' or regexp_replace(x,'[ .-]','','g') ~ '[0-9]{7,}' then return; end if;
  if not exists(select 1 from public.guia_busquedas where dia=hoy and texto=x)
     and (select count(*) from public.guia_busquedas where dia=hoy)>=300 then return; end if;
  insert into public.guia_busquedas(dia,texto) values(hoy,x)
  on conflict(dia,texto) do update set veces=least(public.guia_busquedas.veces+1,9999);
end $$;
revoke all on function public.guia_anotar_busqueda(text) from public;
grant execute on function public.guia_anotar_busqueda(text) to anon,authenticated;

notify pgrst, 'reload schema';
