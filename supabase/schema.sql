create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  tipo text not null default 'particular' check (tipo in ('particular','concesionario')),
  nombre_comercial text,
  whatsapp text
);

create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id) values (new.id);
  return new;
end $$;

create trigger al_crear_usuario after insert on auth.users
for each row execute function public.crear_perfil();

create table public.vehiculos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  marca text not null,
  modelo text not null,
  anio smallint not null check (anio between 1950 and 2100),
  precio_usd integer not null check (precio_usd > 0),
  km integer check (km >= 0),
  transmision text check (transmision in ('manual','automatica')),
  combustible text check (combustible in ('gasolina','diesel','hibrido','electrico','gas')),
  ciudad text not null,
  descripcion text,
  whatsapp text not null,
  imagenes text[] not null default '{}',
  estado text not null default 'activo' check (estado in ('activo','vendido')),
  created_at timestamptz not null default now()
);

create index on public.vehiculos (marca);
create index on public.vehiculos (anio);
create index on public.vehiculos (precio_usd);
create index on public.vehiculos (created_at desc);

-- RLS: obligatorio desde el día 1
alter table public.perfiles enable row level security;
alter table public.vehiculos enable row level security;

create policy "perfiles: lectura publica" on public.perfiles for select using (true);
create policy "perfiles: editar propio" on public.perfiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "vehiculos: lectura" on public.vehiculos for select
  using (estado = 'activo' or auth.uid() = user_id);
create policy "vehiculos: insertar propio" on public.vehiculos for insert to authenticated
  with check (auth.uid() = user_id);
create policy "vehiculos: editar propio" on public.vehiculos for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "vehiculos: borrar propio" on public.vehiculos for delete to authenticated
  using (auth.uid() = user_id);
