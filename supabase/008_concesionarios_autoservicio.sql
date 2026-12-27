-- KARRO · 008: cuenta de concesionario al instante y verificación manual. Idempotente.
-- La tabla se llama negocios_concesionario porque la base ya tenía otra "concesionarios", que no se toca.
-- Ejecutar DESPUÉS de 007 y ANTES del deploy. No vuelvas a ejecutar 007 después de esta:
-- Postgres no deja quitarle columnas a la vista que aquí se amplía.
--
-- PARA VERIFICAR UN CONCESIONARIO, sin SQL: Table Editor > negocios_concesionario > filtra verificacion =
-- pendiente > cambia la celda a "aprobada" o "rechazada" (y, si quieres, escribe motivo_rechazo:
-- esa persona lo verá). PARA DESACTIVAR una cuenta: perfiles > tipo = particular. No podrá reactivarla.
begin;

do $$ begin
  -- Enum y no text: el Table Editor lo muestra como lista y no admite errores al escribir.
  create type public.verificacion_concesionario as enum ('sin_solicitar', 'pendiente', 'aprobada', 'rechazada');
exception when duplicate_object then null;
end $$;

-- 1. Datos del negocio. Una fila por cuenta: la segunda alta choca con la clave primaria.
create table if not exists public.negocios_concesionario (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nombre_comercial text not null
    constraint negocios_concesionario_nombre check (char_length(trim(nombre_comercial)) between 2 and 100),
  ciudad text not null
    constraint negocios_concesionario_ciudad check (char_length(trim(ciudad)) between 2 and 60),
  modalidad text not null
    constraint negocios_concesionario_modalidad check (modalidad in ('local','consignacion','ambos')),
  direccion text
    constraint negocios_concesionario_direccion check (char_length(trim(direccion)) between 5 and 160),
  mapa_url text
    constraint negocios_concesionario_mapa check (char_length(mapa_url) <= 500 and mapa_url ~
      '^https://(maps\.app\.goo\.gl/|goo\.gl/maps/|maps\.google\.com/|(www\.)?google\.(com|co\.ve)/maps)[^[:space:]]*$'),
  zona text
    constraint negocios_concesionario_zona check (char_length(trim(zona)) between 2 and 100),
  experiencia text not null
    constraint negocios_concesionario_experiencia check (experiencia in ('menos_1','1_3','4_10','mas_10')),
  responsable_nombre text not null
    constraint negocios_concesionario_responsable check (char_length(trim(responsable_nombre)) between 3 and 80),
  responsable_cargo text not null
    constraint negocios_concesionario_cargo check (char_length(trim(responsable_cargo)) between 2 and 60),
  whatsapp text not null
    constraint negocios_concesionario_whatsapp check (whatsapp ~ '^[1-9][0-9]{9,14}$'),
  enlace text
    constraint negocios_concesionario_enlace check (char_length(enlace) <= 200 and enlace ~ '^https://[^[:space:]]+$'),
  rif text
    constraint negocios_concesionario_rif check (rif ~ '^[VEJPGC]-[0-9]{8}-[0-9]$'),
  verificacion public.verificacion_concesionario not null default 'sin_solicitar',
  motivo_rechazo text
    constraint negocios_concesionario_motivo check (char_length(motivo_rechazo) <= 300),
  verificado_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Con local hay dirección; solo a consignación hay zona, y nunca la dirección de una casa.
  constraint negocios_concesionario_ubicacion check (
    case when modalidad = 'consignacion'
      then zona is not null and direccion is null and mapa_url is null
      else direccion is not null and zona is null end),
  constraint negocios_concesionario_verificacion_rif check (
    verificacion not in ('pendiente','aprobada') or rif is not null)
);

comment on column public.negocios_concesionario.verificacion is
  'La cambia solo KARRO, desde el dashboard: aprobada muestra la insignia verde.';
comment on column public.negocios_concesionario.motivo_rechazo is 'Opcional. Lo ve el dueño de la cuenta.';

-- Un RIF verifica una sola cuenta. No se exige antes de verificar: si no, bastaría con escribir
-- el RIF de otro negocio para bloquear a su dueño real.
create unique index if not exists negocios_concesionario_rif_verificado
  on public.negocios_concesionario (rif) where verificacion = 'aprobada';
create index if not exists negocios_concesionario_pendientes
  on public.negocios_concesionario (updated_at) where verificacion = 'pendiente';

-- 2. Cada quien lee y escribe solo su fila. verificacion, motivo_rechazo, verificado_at y las
--    fechas no están en los GRANT: ni con la API directa se pueden enviar.
alter table public.negocios_concesionario enable row level security;
revoke all on public.negocios_concesionario from public, anon, authenticated;
grant select on public.negocios_concesionario to authenticated;
grant insert (nombre_comercial, ciudad, modalidad, direccion, mapa_url, zona, experiencia,
              responsable_nombre, responsable_cargo, whatsapp, enlace, rif) on public.negocios_concesionario to authenticated;
grant update (nombre_comercial, ciudad, modalidad, direccion, mapa_url, zona, experiencia,
              responsable_nombre, responsable_cargo, whatsapp, enlace, rif) on public.negocios_concesionario to authenticated;

drop policy if exists "negocios_concesionario: leer propio" on public.negocios_concesionario;
create policy "negocios_concesionario: leer propio" on public.negocios_concesionario for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "negocios_concesionario: crear propio" on public.negocios_concesionario;
create policy "negocios_concesionario: crear propio" on public.negocios_concesionario for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "negocios_concesionario: editar propio" on public.negocios_concesionario;
create policy "negocios_concesionario: editar propio" on public.negocios_concesionario for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 3. Estado de la verificación.
create or replace function public.validar_negocio_concesionario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if not exists (select 1 from auth.users u where u.id = new.user_id and u.email_confirmed_at is not null) then
      raise exception using errcode = 'P0001', hint = 'correo_sin_confirmar',
        message = 'Confirma tu correo antes de activar la cuenta de concesionario.';
    end if;
    new.verificacion := case when new.rif is null then 'sin_solicitar' else 'pendiente' end::public.verificacion_concesionario;

  elsif new.verificacion is distinct from old.verificacion then
    -- Solo el dashboard llega aquí: authenticated no tiene permiso sobre la columna.
    new.verificado_at := case when new.verificacion = 'aprobada' then now() end;
    if new.verificacion <> 'rechazada' then new.motivo_rechazo := null; end if;

  elsif (new.nombre_comercial, new.rif) is distinct from (old.nombre_comercial, old.rif)
     -- Corregir cualquier dato tras un rechazo vuelve a pedir revisión. Escribir el motivo, no.
     or (old.verificacion = 'rechazada' and new.motivo_rechazo is not distinct from old.motivo_rechazo) then
    -- Lo verificado fue ese nombre con ese RIF: si cambian, se revisan de nuevo.
    new.verificacion := case when new.rif is null then 'sin_solicitar' else 'pendiente' end::public.verificacion_concesionario;
    new.verificado_at := null;
    new.motivo_rechazo := null;
  end if;
  return new;
end $$;

-- 4. Al completar los datos la cuenta pasa a concesionario. Es la única vía fuera del dashboard: el
--    bloqueo de perfiles.tipo (005) sigue intacto. Solo en el alta: una cuenta desactivada desde el
--    dashboard conserva su fila, así que editarla no la reactiva.
create or replace function public.activar_negocio_concesionario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, tipo) values (new.user_id, 'concesionario')
  on conflict (id) do update set tipo = 'concesionario';
  return null;
end $$;

revoke all on function public.validar_negocio_concesionario(), public.activar_negocio_concesionario()
  from public, anon, authenticated;

drop trigger if exists validar_negocio_concesionario on public.negocios_concesionario;
create trigger validar_negocio_concesionario before insert or update on public.negocios_concesionario
for each row execute function public.validar_negocio_concesionario();

drop trigger if exists activar_negocio_concesionario on public.negocios_concesionario;
create trigger activar_negocio_concesionario after insert on public.negocios_concesionario
for each row execute function public.activar_negocio_concesionario();

-- 5. Vista pública. El nombre sale de negocios_concesionario, para que cambiarlo siempre pase por la regla
--    de arriba. La insignia verde ya no depende de las ventas, que declara el propio vendedor.
--    RIF, responsable, WhatsApp y enlace son privados.
revoke update (nombre_comercial) on public.perfiles from authenticated;

create or replace view public.perfiles_publicos as
  select p.id, p.tipo, coalesce(c.nombre_comercial, p.nombre_comercial) as nombre_comercial,
         p.nombre_publico, p.avatar_url, p.banner_url, p.bio,
         m.publicados as publicados_total,
         m.vendidos as vendidos_total,
         round(m.vendidos::numeric / nullif(m.publicados, 0) * 100, 1)::numeric(5,1) as tasa_cierre_pct,
         coalesce(c.verificacion = 'aprobada', false) as es_concesionario_verificado,
         c.ciudad, c.modalidad, c.experiencia, c.direccion, c.mapa_url, c.zona
  from public.perfiles p
  left join public.negocios_concesionario c on c.user_id = p.id
  cross join lateral (
    select count(*)::integer as publicados, (count(*) filter (where l.fue_vendido))::integer as vendidos
    from public.vehiculos_metricas_log l
    where l.user_id = p.id
  ) m
  where p.tipo = 'concesionario';

revoke all on public.perfiles_publicos from public, anon, authenticated;
grant select on public.perfiles_publicos to anon, authenticated;

-- 6. Las solicitudes de 007 ya no se usan. Se conservan las recibidas, pero no entran nuevas.
revoke insert on public.solicitudes_concesionario from authenticated;
revoke insert (nombre_comercial, ciudad, whatsapp, rif, nota) on public.solicitudes_concesionario from authenticated;
drop policy if exists "solicitudes: crear propia" on public.solicitudes_concesionario;

commit;

notify pgrst, 'reload schema';
