-- KARRO · 006: el último carácter de la placa puede ser número o letra. Idempotente.
-- Ejecutar DESPUÉS de 003 y JUSTO ANTES del deploy: el código nuevo guarda texto.
-- No vuelvas a ejecutar 003 después de esta: su CHECK numérico ya no aplica.
--
-- Se convierte la columna en su sitio y conserva el nombre 'placa_ultimo_digito':
-- es la única fuente de verdad, y renombrarla rompería la ficha en producción
-- entre la migración y el deploy. Los datos (0–9) pasan a '0'–'9'.
begin;

-- Primero el CHECK viejo: compara con números y bloquearía el cambio de tipo.
alter table public.vehiculos drop constraint if exists vehiculos_placa_ultimo_digito;

alter table public.vehiculos
  alter column placa_ultimo_digito type text using placa_ultimo_digito::text;

-- Un solo carácter en mayúscula: la placa completa sigue sin poder guardarse.
alter table public.vehiculos
  add constraint vehiculos_placa_ultimo_digito check (
    placa_ultimo_digito is null or placa_ultimo_digito ~ '^[A-Z0-9]$');

comment on column public.vehiculos.placa_ultimo_digito is
  'Solo el último carácter (0-9 o A-Z). Nunca guardar la placa completa: facilita clonación y acoso.';

-- El cambio de tipo conserva los permisos por columna de 003; se reafirman por si faltaran.
grant insert (placa_ultimo_digito), update (placa_ultimo_digito)
  on public.vehiculos to authenticated;

commit;

notify pgrst, 'reload schema';
