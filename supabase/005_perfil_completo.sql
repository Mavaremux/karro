-- KARRO · 005: perfil editable. Idempotente: se puede ejecutar más de una vez,
-- también encima de su primera versión (sin INSERT propio ni trigger de tipo).
-- Ejecutar DESPUÉS de 002 y ANTES del deploy. No vuelvas a ejecutar 002 después de esta:
-- Postgres no deja quitarle columnas a la vista que aquí se amplía.
-- Cambia 'dyastpf2c' si tu cloud name de Cloudinary es otro (igual que en 001).
begin;

alter table public.perfiles
  add column if not exists nombre_publico text,
  add column if not exists bio text,
  add column if not exists avatar_url text,
  add column if not exists banner_url text;

-- Un CHECK con valor null pasa: los cuatro campos son opcionales.
-- Las imágenes se atan a nuestra cuenta: con solo el dominio serviría la de cualquiera.
alter table public.perfiles
  drop constraint if exists perfiles_nombre_publico,
  drop constraint if exists perfiles_bio,
  drop constraint if exists perfiles_avatar_url,
  drop constraint if exists perfiles_banner_url,
  -- NOT VALID: un nombre de 1 letra guardado con la versión anterior no bloquea la migración.
  add constraint perfiles_nombre_publico check (
    nombre_publico is null or char_length(trim(nombre_publico)) between 2 and 60) not valid,
  add constraint perfiles_bio check (bio is null or char_length(bio) <= 300),
  add constraint perfiles_avatar_url check (
    avatar_url ~ '^https://res\.cloudinary\.com/dyastpf2c/image/upload/[^[:space:]]+$'
    and char_length(avatar_url) <= 500),
  add constraint perfiles_banner_url check (
    banner_url ~ '^https://res\.cloudinary\.com/dyastpf2c/image/upload/[^[:space:]]+$'
    and char_length(banner_url) <= 500);

-- Permisos desde cero. 'tipo' no aparece: solo se cambia desde el dashboard.
-- nombre, nombre_comercial y whatsapp ya los concedía 001 y se conservan.
alter table public.perfiles enable row level security;
revoke all on public.perfiles from public, anon, authenticated;
grant select on public.perfiles to authenticated;
grant update (nombre, nombre_comercial, whatsapp, nombre_publico, bio, avatar_url, banner_url)
  on public.perfiles to authenticated;
-- Por si falta la fila que crea el trigger de registro.
grant insert (id, nombre_publico, bio, avatar_url, banner_url) on public.perfiles to authenticated;

-- Cada quien lee y edita solo su fila.
drop policy if exists "perfiles: lectura publica" on public.perfiles;
drop policy if exists "perfiles: leer propio" on public.perfiles;
create policy "perfiles: leer propio" on public.perfiles for select to authenticated
  using (auth.uid() = id);
drop policy if exists "perfiles: editar propio" on public.perfiles;
create policy "perfiles: editar propio" on public.perfiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "perfiles: crear propio" on public.perfiles;
create policy "perfiles: crear propio" on public.perfiles for insert to authenticated
  with check (auth.uid() = id);

-- Segunda barrera: aunque un GRANT futuro abra 'tipo' por error, el cambio se rechaza.
-- Sin security definer, para que current_user sea el rol real de quien escribe.
create or replace function public.prevent_tipo_escalation() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.tipo is distinct from old.tipo and current_user in ('anon', 'authenticated') then
    raise exception 'tipo solo se cambia desde el panel' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists prevent_tipo_escalation on public.perfiles;
create trigger prevent_tipo_escalation before update on public.perfiles
for each row execute function public.prevent_tipo_escalation();

-- Vista pública: sigue limitada a concesionarios y sin whatsapp ni nombre privado.
create or replace view public.perfiles_publicos as
  select id, tipo, nombre_comercial, nombre_publico, avatar_url, banner_url, bio
  from public.perfiles
  where tipo = 'concesionario';

revoke all on public.perfiles_publicos from public, anon, authenticated;
grant select on public.perfiles_publicos to anon, authenticated;

commit;

notify pgrst, 'reload schema';
