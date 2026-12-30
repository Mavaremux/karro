-- KARRO · 010: datos públicos de quien tiene anuncios activos, también particulares. Idempotente.
-- Ejecutar DESPUÉS de 008 y ANTES del deploy: /vendedores/[id] la necesita. No depende de 009, que va
-- justo después del deploy. Como perfiles_publicos, la vista salta RLS a propósito: solo expone
-- columnas públicas. Nunca correo, teléfono ni nombre privado. El linter la marcará: es intencional.
begin;

create or replace view public.vendedores_publicos as
  select p.id, p.tipo,
         nullif(trim(case when p.tipo = 'concesionario'
                          then coalesce(c.nombre_comercial, p.nombre_comercial, p.nombre_publico)
                          else p.nombre_publico end), '') as nombre,
         p.avatar_url,
         -- Solo el mes, en hora de Venezuela: la fecha y la hora exactas no se publican.
         date_trunc('month', u.created_at at time zone 'America/Caracas') at time zone 'America/Caracas' as miembro_desde,
         count(v.id)::integer as activos
  from public.perfiles p
  join auth.users u on u.id = p.id
  join public.vehiculos v on v.user_id = p.id and v.estado = 'activo'
  left join public.negocios_concesionario c on c.user_id = p.id
  group by p.id, c.nombre_comercial, u.created_at;

revoke all on public.vendedores_publicos from public, anon, authenticated;
grant select on public.vendedores_publicos to anon, authenticated;

commit;

notify pgrst, 'reload schema';
