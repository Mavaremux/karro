-- KARRO · 001: grants explícitos, privacidad de perfiles e invariantes en la BD.
-- Ejecutar DESPUÉS de schema.sql y junto con el parche de código (normaliza el WhatsApp).
-- Cambia 'dyastpf2c' si tu cloud name de Cloudinary es otro, o NINGÚN insert pasará.
begin;

-- 1. Permisos explícitos. La service_role queda para scripts de administración, nunca en la app.
revoke all on public.perfiles, public.vehiculos from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.vehiculos to anon, authenticated;
grant insert (marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, whatsapp, imagenes, estado)
  on public.vehiculos to authenticated;
grant update (marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, whatsapp, imagenes, estado)
  on public.vehiculos to authenticated;
grant delete on public.vehiculos to authenticated;
grant select on public.perfiles to authenticated;
grant update (nombre, nombre_comercial, whatsapp) on public.perfiles to authenticated;  -- 'tipo' solo desde el dashboard
grant select, insert, update, delete on public.perfiles, public.vehiculos to service_role;

-- 2. Cada usuario lee solo su perfil. La insignia de F4 se expondrá con una vista (sin teléfono).
drop policy "perfiles: lectura publica" on public.perfiles;
create policy "perfiles: leer propio" on public.perfiles for select to authenticated using (auth.uid() = id);

-- 3. Usuarios creados antes del trigger.
insert into public.perfiles (id) select id from auth.users on conflict (id) do nothing;

-- 4. Normaliza teléfonos ya guardados a formato wa.me (58XXXXXXXXXX).
update public.vehiculos set whatsapp = regexp_replace(whatsapp, '\D', '', 'g') where whatsapp ~ '\D';
update public.vehiculos set whatsapp = '58' || substr(whatsapp, 4) where whatsapp ~ '^580[0-9]{10}$';
update public.vehiculos set whatsapp = '58' || substr(whatsapp, 2) where whatsapp ~ '^0[0-9]{10}$';

-- 5. Zod vive en el cliente y se salta con la anon key: las reglas van también aquí.
--    NOT VALID: se exige a filas nuevas o editadas, sin bloquear la migración por datos viejos.
alter table public.vehiculos
  add constraint vehiculos_whatsapp_formato check (whatsapp ~ '^[1-9][0-9]{9,14}$') not valid,
  add constraint vehiculos_textos check (
    char_length(marca) between 1 and 40 and char_length(modelo) between 1 and 60
    and char_length(ciudad) between 1 and 40 and char_length(coalesce(descripcion, '')) <= 500) not valid,
  add constraint vehiculos_imagenes check (
    cardinality(imagenes) between 1 and 8 and array_position(imagenes, null) is null
    and array_to_string(imagenes, ' ') ~
      '^https://res\.cloudinary\.com/dyastpf2c/image/upload/[^ ]+( https://res\.cloudinary\.com/dyastpf2c/image/upload/[^ ]+)*$') not valid;

commit;
