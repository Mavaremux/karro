-- KARRO · 007: cuentas de concesionario, límites por tipo de cuenta e historial de ventas. Idempotente.
-- Ejecutar DESPUÉS de 006 y ANTES del deploy.
-- No vuelvas a ejecutar 001 ni 005 después de esta: 001 repondría el tope de 8 fotos y
-- Postgres no deja quitarle columnas a la vista que aquí se amplía.
-- Cambia 'dyastpf2c' si tu cloud name de Cloudinary es otro (igual que en 001).
begin;

-- 1. Límites por tipo de cuenta. Única fuente en la base; espejo de src/lib/constants.ts.
create or replace function public.limites_cuenta(p_user_id uuid)
returns table (tipo text, max_fotos integer, max_diario integer)
language sql stable security definer set search_path = '' as $$
  select t.tipo,
         case when t.tipo = 'concesionario' then 16 else 8 end,
         case when t.tipo = 'concesionario' then 25 else 5 end
  from (select coalesce((select p.tipo from public.perfiles p where p.id = p_user_id), 'particular') as tipo) t;
$$;

-- 2. Una fila por auto publicado, para siempre. Borrar el anuncio solo pone vehiculo_id en null:
--    no libera cupo diario ni mejora la tasa de cierre. UNIQUE admite varios null.
create table if not exists public.vehiculos_metricas_log (
  id uuid primary key default gen_random_uuid(),
  vehiculo_id uuid unique references public.vehiculos(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  fue_vendido boolean not null default false,
  publicado_at timestamptz not null default now(),
  vendido_at timestamptz
);

create index if not exists vehiculos_metricas_log_usuario
  on public.vehiculos_metricas_log (user_id, publicado_at desc);

-- Sin políticas ni permisos: solo la tocan las funciones de abajo y la vista pública (en totales).
alter table public.vehiculos_metricas_log enable row level security;
revoke all on public.vehiculos_metricas_log from public, anon, authenticated;

-- 3. El CHECK de 001 fijaba 8 fotos. Se repone igual (mínimo 1, solo nuestra cuenta de
--    Cloudinary) con el tope absoluto de 16; el de cada tipo de cuenta lo ponen los triggers.
alter table public.vehiculos drop constraint if exists vehiculos_imagenes;
alter table public.vehiculos
  add constraint vehiculos_imagenes check (
    cardinality(imagenes) between 1 and 16 and array_position(imagenes, null) is null
    and array_to_string(imagenes, ' ') ~
      '^https://res\.cloudinary\.com/dyastpf2c/image/upload/[^ ]+( https://res\.cloudinary\.com/dyastpf2c/image/upload/[^ ]+)*$') not valid;

-- Un auto siempre nace activo (default). Sin esto se podrían insertar ya "vendidos" por la API.
revoke insert (estado) on public.vehiculos from authenticated;

-- 4. Triggers. hint identifica el límite para que la app sepa que el mensaje es para la persona.
create or replace function public.exigir_cupo_diario(p_user_id uuid, p_reservados integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tipo text;
  v_max integer;
begin
  select l.tipo, l.max_diario into v_tipo, v_max from public.limites_cuenta(p_user_id) l;
  if (select count(*) from public.vehiculos_metricas_log m
      where m.user_id = p_user_id
        and m.publicado_at >= now() - interval '24 hours') + p_reservados > v_max then
    raise exception using errcode = 'P0001', hint = 'limite_diario', message =
      format('Alcanzaste el límite diario de publicaciones (%s cada 24 h).', v_max)
      || case when v_tipo = 'concesionario' then ''
              else ' Si manejas un concesionario, solicita tu cuenta comercial.' end;
  end if;
end $$;

create or replace function public.validar_alta_vehiculo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- En fila: dos publicaciones simultáneas de la misma persona no se cuelan por el mismo cupo.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text, 7));

  if coalesce(cardinality(new.imagenes), 0) > (select l.max_fotos from public.limites_cuenta(new.user_id) l) then
    raise exception using errcode = 'P0001', hint = 'limite_fotos',
      message = 'Has alcanzado el máximo de fotos para tu tipo de cuenta.';
  end if;
  perform public.exigir_cupo_diario(new.user_id, 1);
  return new;
end $$;

create or replace function public.validar_edicion_vehiculo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Quien pasó de concesionario a particular conserva sus fotos: solo no puede sumar más.
  if coalesce(cardinality(new.imagenes), 0) > coalesce(cardinality(old.imagenes), 0)
     and cardinality(new.imagenes) > (select l.max_fotos from public.limites_cuenta(new.user_id) l) then
    raise exception using errcode = 'P0001', hint = 'limite_fotos',
      message = 'Has alcanzado el máximo de fotos para tu tipo de cuenta.';
  end if;
  return new;
end $$;

create or replace function public.registrar_vehiculo_publicado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.vehiculos_metricas_log (vehiculo_id, user_id, fue_vendido, publicado_at, vendido_at)
  values (new.id, new.user_id, new.estado = 'vendido', new.created_at,
          case when new.estado = 'vendido' then now() end)
  on conflict (vehiculo_id) do nothing;
  -- Segundo control: en un INSERT de varias filas, el BEFORE corre antes de que exista este registro.
  perform public.exigir_cupo_diario(new.user_id, 0);
  return null;
end $$;

-- Una fila por auto: alternar activo/vendido nunca suma dos ventas.
create or replace function public.actualizar_vehiculo_vendido() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.estado = 'vendido' then
    update public.vehiculos_metricas_log
      set fue_vendido = true, vendido_at = coalesce(vendido_at, now())
      where vehiculo_id = new.id;
  else
    update public.vehiculos_metricas_log
      set fue_vendido = false, vendido_at = null
      where vehiculo_id = new.id;
  end if;
  return null;
end $$;

revoke all on function
  public.limites_cuenta(uuid),
  public.exigir_cupo_diario(uuid, integer),
  public.validar_alta_vehiculo(),
  public.validar_edicion_vehiculo(),
  public.registrar_vehiculo_publicado(),
  public.actualizar_vehiculo_vendido()
from public, anon, authenticated;

drop trigger if exists validar_alta_vehiculo on public.vehiculos;
create trigger validar_alta_vehiculo before insert on public.vehiculos
for each row execute function public.validar_alta_vehiculo();

drop trigger if exists validar_edicion_vehiculo on public.vehiculos;
create trigger validar_edicion_vehiculo before update of imagenes on public.vehiculos
for each row execute function public.validar_edicion_vehiculo();

drop trigger if exists registrar_vehiculo_publicado on public.vehiculos;
create trigger registrar_vehiculo_publicado after insert on public.vehiculos
for each row execute function public.registrar_vehiculo_publicado();

drop trigger if exists actualizar_vehiculo_vendido on public.vehiculos;
create trigger actualizar_vehiculo_vendido after update of estado on public.vehiculos
for each row when (new.estado is distinct from old.estado)
execute function public.actualizar_vehiculo_vendido();

-- Autos anteriores a esta migración. vendido_at queda en null: esa fecha no se conoce.
insert into public.vehiculos_metricas_log (vehiculo_id, user_id, fue_vendido, publicado_at)
select id, user_id, estado = 'vendido', created_at from public.vehiculos
on conflict (vehiculo_id) do nothing;

-- 5. Totales públicos. La vista ya corría con permisos de su dueño y solo con concesionarios (002):
--    se amplía en vez de duplicar los totales en otra tabla, que podría desincronizarse.
--    No expone el historial, ni correo, ni teléfono. Las columnas nuevas van al final.
--    La tasa no lleva LEAST(100, …): ignora los null y daría 100 a quien no ha publicado nada.
--    Tampoco hace falta: vendidos es un subconjunto de publicados.
create or replace view public.perfiles_publicos as
  select p.id, p.tipo, p.nombre_comercial, p.nombre_publico, p.avatar_url, p.banner_url, p.bio,
         m.publicados as publicados_total,
         m.vendidos as vendidos_total,
         round(m.vendidos::numeric / nullif(m.publicados, 0) * 100, 1)::numeric(5,1) as tasa_cierre_pct,
         p.tipo = 'concesionario' and m.vendidos > 5 as es_concesionario_verificado
  from public.perfiles p
  cross join lateral (
    select count(*)::integer as publicados, (count(*) filter (where l.fue_vendido))::integer as vendidos
    from public.vehiculos_metricas_log l
    where l.user_id = p.id
  ) m
  where p.tipo = 'concesionario';

revoke all on public.perfiles_publicos from public, anon, authenticated;
grant select on public.perfiles_publicos to anon, authenticated;

-- Totales propios, también para particulares. No recibe parámetros: nadie consulta los de otro.
create or replace function public.mis_estadisticas()
returns table (publicados_total integer, vendidos_total integer, tasa_cierre_pct numeric)
language sql stable security definer set search_path = '' as $$
  select m.publicados, m.vendidos,
         round(m.vendidos::numeric / nullif(m.publicados, 0) * 100, 1)
  from (
    select count(*)::integer as publicados, (count(*) filter (where l.fue_vendido))::integer as vendidos
    from public.vehiculos_metricas_log l
    where l.user_id = (select auth.uid())
  ) m;
$$;
revoke all on function public.mis_estadisticas() from public, anon, authenticated;
grant execute on function public.mis_estadisticas() to authenticated;

-- 6. Solicitudes de cuenta de concesionario. Se aprueban desde el dashboard.
create table if not exists public.solicitudes_concesionario (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre_comercial text not null
    constraint solicitudes_nombre check (char_length(trim(nombre_comercial)) between 2 and 100),
  ciudad text not null
    constraint solicitudes_ciudad check (char_length(trim(ciudad)) between 2 and 60),
  whatsapp text not null
    constraint solicitudes_whatsapp check (whatsapp ~ '^[1-9][0-9]{9,14}$'),
  rif text
    constraint solicitudes_rif check (rif ~ '^[VEJPGC]-[0-9]{8}-[0-9]$'),
  nota text
    constraint solicitudes_nota check (char_length(nota) between 1 and 400),
  estado text not null default 'pendiente'
    constraint solicitudes_estado check (estado in ('pendiente','aprobada','rechazada')),
  created_at timestamptz not null default now()
);

create unique index if not exists solicitudes_una_pendiente
  on public.solicitudes_concesionario (user_id) where estado = 'pendiente';

-- INSERT solo de estas columnas: user_id, estado y created_at los pone siempre la base.
alter table public.solicitudes_concesionario enable row level security;
revoke all on public.solicitudes_concesionario from public, anon, authenticated;
grant select on public.solicitudes_concesionario to authenticated;
grant insert (nombre_comercial, ciudad, whatsapp, rif, nota) on public.solicitudes_concesionario to authenticated;

drop policy if exists "solicitudes: leer propias" on public.solicitudes_concesionario;
create policy "solicitudes: leer propias" on public.solicitudes_concesionario for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "solicitudes: crear propia" on public.solicitudes_concesionario;
create policy "solicitudes: crear propia" on public.solicitudes_concesionario for insert to authenticated
  with check ((select auth.uid()) = user_id and estado = 'pendiente');

commit;

notify pgrst, 'reload schema';

-- PARA APROBAR UNA SOLICITUD (en el SQL Editor, con el id de la solicitud):
--   with s as (
--     update public.solicitudes_concesionario set estado = 'aprobada'
--     where id = 'ID-DE-LA-SOLICITUD' and estado = 'pendiente' returning user_id, nombre_comercial)
--   update public.perfiles p set tipo = 'concesionario', nombre_comercial = s.nombre_comercial
--   from s where p.id = s.user_id;
