-- KARRO · 003: especificaciones opcionales de confianza. Idempotente.
-- Ejecutar DESPUÉS de 001 y ANTES del deploy: la ficha y los formularios leen estas columnas.
begin;

alter table public.vehiculos
  add column if not exists estado_cauchos text,
  add column if not exists aire_acondicionado text,
  add column if not exists cantidad_duenos text,
  add column if not exists papeles text,
  add column if not exists llaves smallint,
  add column if not exists color text,
  add column if not exists placa_ultimo_digito smallint,
  add column if not exists condicion_tags text[] not null default '{}';

comment on column public.vehiculos.placa_ultimo_digito is
  'Solo el último dígito. Nunca guardar la placa completa: facilita clonación y acoso.';

alter table public.vehiculos
  drop constraint if exists vehiculos_estado_cauchos,
  drop constraint if exists vehiculos_aire_acondicionado,
  drop constraint if exists vehiculos_cantidad_duenos,
  drop constraint if exists vehiculos_papeles,
  drop constraint if exists vehiculos_llaves,
  drop constraint if exists vehiculos_color,
  drop constraint if exists vehiculos_placa_ultimo_digito,
  drop constraint if exists vehiculos_condicion_tags;

alter table public.vehiculos
  add constraint vehiculos_estado_cauchos check (
    estado_cauchos is null or estado_cauchos in ('nuevos','buen_estado','media_vida','para_cambiar')),
  add constraint vehiculos_aire_acondicionado check (
    aire_acondicionado is null or aire_acondicionado in ('funciona','requiere_revision','no_tiene')),
  add constraint vehiculos_cantidad_duenos check (
    cantidad_duenos is null or cantidad_duenos in ('1','2','3_mas')),
  add constraint vehiculos_papeles check (
    papeles is null or papeles in ('titulo_listo','con_poder','en_tramite')),
  add constraint vehiculos_llaves check (llaves is null or llaves in (1, 2)),
  add constraint vehiculos_color check (color is null or char_length(trim(color)) between 2 and 30),
  add constraint vehiculos_placa_ultimo_digito check (
    placa_ultimo_digito is null or placa_ultimo_digito between 0 and 9),
  add constraint vehiculos_condicion_tags check (
    condicion_tags <@ array['motor_hecho','caja_hecha','pintura_detalles','sin_detalles',
                            'servicios_al_dia','cauchos_originales']::text[]
    and cardinality(condicion_tags) <= 6);

-- 001 concede por columna: sin esto, publicar y editar fallarían con 42501.
-- SELECT es a nivel de tabla y ya cubre las columnas nuevas. La RLS no cambia.
grant insert (estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color,
              placa_ultimo_digito, condicion_tags) on public.vehiculos to authenticated;
grant update (estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color,
              placa_ultimo_digito, condicion_tags) on public.vehiculos to authenticated;

commit;

notify pgrst, 'reload schema';
