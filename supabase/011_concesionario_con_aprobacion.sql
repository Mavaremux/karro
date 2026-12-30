-- KARRO · 011: ser concesionario exige solicitud y aprobación de KARRO. Idempotente.
-- Ejecutar DESPUÉS de 010 y JUNTO con el deploy. No vuelvas a ejecutar 008 después de esta:
-- repondría la activación automática.
--
-- CÓMO REVISAR UNA SOLICITUD, sin SQL: Table Editor > negocios_concesionario
--   1. Filtra verificacion = pendiente.
--   2. Comprueba el RIF en el portal del SENIAT y que el nombre, el enlace y el responsable coincidan.
--   3. Cambia verificacion a "aprobada", o a "rechazada" con el porqué en motivo_rechazo (la persona lo lee).
--   4. Vuelve a mirar la fila: mientras está pendiente, su dueño puede editarla.
-- Aprobar activa la cuenta y la insignia; cualquier otro estado la devuelve a particular. Para quitar una
-- cuenta, cámbiala a "rechazada" con su motivo. Un RIF solo puede aprobarse en una cuenta.
-- Las filas anteriores sin RIF o sin enlace no admiten cambios hasta tener ambos.
begin;

-- 1. RIF y enlace obligatorios. NOT VALID: las filas viejas se quedan como están.
--    Se quitan primero para que la migración pueda corregir esas filas en el paso 4.
alter table public.negocios_concesionario
  drop constraint if exists negocios_concesionario_rif_obligatorio,
  drop constraint if exists negocios_concesionario_enlace_obligatorio;

-- 2. Estado de la solicitud.
create or replace function public.validar_negocio_concesionario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if not exists (select 1 from auth.users u where u.id = new.user_id and u.email_confirmed_at is not null) then
      raise exception using errcode = 'P0001', hint = 'correo_sin_confirmar',
        message = 'Confirma tu correo antes de enviar la solicitud.';
    end if;
    new.verificacion := 'pendiente';
    new.verificado_at := null;
    new.motivo_rechazo := null;

  elsif new.verificacion is distinct from old.verificacion then
    -- Solo el dashboard llega aquí: authenticated no tiene permiso sobre la columna.
    new.verificado_at := case when new.verificacion = 'aprobada' then now() end;
    if new.verificacion <> 'rechazada' then new.motivo_rechazo := null; end if;

  -- Lo aprobado fue ese nombre con ese RIF: si cambian, se revisan de nuevo.
  elsif (old.verificacion = 'aprobada' and (new.nombre_comercial, new.rif) is distinct from (old.nombre_comercial, old.rif))
     -- Guardar tras un rechazo, o completar una fila vieja, la envía a revisión. Escribir el motivo, no.
     or (old.verificacion in ('rechazada', 'sin_solicitar') and new.motivo_rechazo is not distinct from old.motivo_rechazo) then
    new.verificacion := 'pendiente';
    new.verificado_at := null;
    new.motivo_rechazo := null;
  end if;
  return new;
end $$;

-- 3. El tipo de cuenta sigue a la aprobación. Reemplaza a la activación automática de 008. El bloqueo de
--    perfiles.tipo (005) sigue intacto: esta función corre con permisos de su dueño y nadie puede llamarla.
drop trigger if exists activar_negocio_concesionario on public.negocios_concesionario;
drop function if exists public.activar_negocio_concesionario();

create or replace function public.sincronizar_tipo_concesionario() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_tipo text := case when new.verificacion = 'aprobada' then 'concesionario' else 'particular' end;
begin
  -- Se compara la fila final: el trigger anterior puede haber cambiado verificacion por su cuenta.
  if tg_op = 'UPDATE' and new.verificacion is not distinct from old.verificacion then return null; end if;
  insert into public.perfiles (id, tipo) values (new.user_id, v_tipo)
  on conflict (id) do update set tipo = excluded.tipo;
  return null;
end $$;

revoke all on function public.validar_negocio_concesionario(), public.sincronizar_tipo_concesionario()
  from public, anon, authenticated;

drop trigger if exists sincronizar_tipo_concesionario on public.negocios_concesionario;
create trigger sincronizar_tipo_concesionario after insert or update on public.negocios_concesionario
for each row execute function public.sincronizar_tipo_concesionario();

-- 4. Cuentas existentes. Una pendiente sin enlace no se podría aprobar: vuelve a su dueño para completarla.
update public.negocios_concesionario set verificacion = 'sin_solicitar'
  where verificacion = 'pendiente' and (rif is null or enlace is null);
-- Sin aprobar, particular. Las que no tienen fila de negocio no se tocan.
update public.perfiles p set tipo = 'particular'
  from public.negocios_concesionario c
  where c.user_id = p.id and c.verificacion <> 'aprobada' and p.tipo = 'concesionario';

alter table public.negocios_concesionario
  add constraint negocios_concesionario_rif_obligatorio check (rif is not null) not valid,
  add constraint negocios_concesionario_enlace_obligatorio check (enlace is not null) not valid;

-- 5. Permisos desde cero: verificacion, motivo_rechazo, verificado_at y las fechas no se pueden enviar.
revoke all on public.negocios_concesionario from public, anon, authenticated;
grant select on public.negocios_concesionario to authenticated;
grant insert (nombre_comercial, ciudad, modalidad, direccion, mapa_url, zona, experiencia,
              responsable_nombre, responsable_cargo, whatsapp, enlace, rif) on public.negocios_concesionario to authenticated;
grant update (nombre_comercial, ciudad, modalidad, direccion, mapa_url, zona, experiencia,
              responsable_nombre, responsable_cargo, whatsapp, enlace, rif) on public.negocios_concesionario to authenticated;

comment on column public.negocios_concesionario.verificacion is
  'La cambia solo KARRO, desde el dashboard: aprobada activa la cuenta y la insignia verde.';
comment on column public.negocios_concesionario.motivo_rechazo is 'Escríbelo al rechazar. Lo lee el dueño de la cuenta.';

commit;

notify pgrst, 'reload schema';
