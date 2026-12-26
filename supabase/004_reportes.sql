-- KARRO · 004: reportes de anuncios. Idempotente: se puede ejecutar más de una vez.
-- Ejecutar DESPUÉS de 001_endurecer.sql. Los reportes se leen solo desde el dashboard.
begin;

create table if not exists public.reportes (
  id uuid primary key default gen_random_uuid(),
  vehiculo_id uuid not null references public.vehiculos(id) on delete cascade,
  motivo text not null
    constraint reportes_motivo check (motivo in ('estafa','datos_falsos','ya_vendido','otro')),
  detalle text
    constraint reportes_detalle check (char_length(detalle) between 1 and 300),
  created_at timestamptz not null default now()
);

create index if not exists reportes_vehiculo_fecha on public.reportes (vehiculo_id, created_at desc);

-- Solo INSERT, y solo de estas columnas: nadie falsifica id ni created_at.
-- Sin GRANT ni política de SELECT/UPDATE/DELETE, esas operaciones quedan denegadas.
alter table public.reportes enable row level security;
revoke all on public.reportes from public, anon, authenticated;
grant insert (vehiculo_id, motivo, detalle) on public.reportes to anon, authenticated;
grant select, delete on public.reportes to service_role;

drop policy if exists "reportes: crear" on public.reportes;
create policy "reportes: crear" on public.reportes for insert to anon, authenticated
  with check (exists (
    select 1 from public.vehiculos v where v.id = vehiculo_id and v.estado = 'activo'
  ));

-- Tope básico contra abuso: la anon key es pública y se puede llamar a la API sin la app.
-- security definer porque quien reporta no puede leer la tabla para contar.
create or replace function public.limitar_reportes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reportes r
      where r.vehiculo_id = new.vehiculo_id
        and r.created_at > now() - interval '24 hours') >= 20 then
    raise exception 'limite de reportes' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke all on function public.limitar_reportes() from public, anon, authenticated;

drop trigger if exists al_reportar on public.reportes;
create trigger al_reportar before insert on public.reportes
for each row execute function public.limitar_reportes();

commit;

-- Que la API vea la tabla nueva sin esperar.
notify pgrst, 'reload schema';
