-- KARRO · 002: datos públicos mínimos del vendedor para la insignia de concesionario.
-- Ejecutar DESPUÉS de 001_endurecer.sql.
-- La vista corre con permisos de su dueño (salta RLS a propósito), por eso solo expone
-- tres columnas, solo concesionarios, y nadie puede escribir a través de ella.
-- El linter de Supabase la marcará como "security definer view": es intencional.
begin;

create or replace view public.perfiles_publicos as
  select id, tipo, nombre_comercial
  from public.perfiles
  where tipo = 'concesionario';

revoke all on public.perfiles_publicos from public, anon, authenticated;
grant select on public.perfiles_publicos to anon, authenticated;

commit;
