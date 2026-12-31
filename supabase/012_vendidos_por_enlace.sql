-- KARRO · 012: un auto vendido se puede abrir con su enlace. Idempotente.
-- Se puede ejecutar antes o después del deploy: sin ella la ficha sigue diciendo "Auto no disponible".
-- No se abre la política de lectura de vehiculos: cualquiera con sesión leería el WhatsApp de quien ya
-- vendió. Esta función salta RLS a propósito: pide el id, devuelve un solo auto y no incluye whatsapp.
begin;

create or replace function public.vehiculo_vendido(p_id uuid)
returns table (id uuid, user_id uuid, marca text, modelo text, anio smallint, precio_usd integer,
  km integer, transmision text, combustible text, ciudad text, descripcion text, imagenes text[],
  estado text, created_at timestamptz, estado_cauchos text, aire_acondicionado text,
  cantidad_duenos text, papeles text, llaves smallint, color text, placa_ultimo_digito text,
  condicion_tags text[])
language sql stable security definer set search_path = '' as $$
  select v.id, v.user_id, v.marca, v.modelo, v.anio, v.precio_usd, v.km, v.transmision, v.combustible,
         v.ciudad, v.descripcion, v.imagenes, v.estado, v.created_at, v.estado_cauchos,
         v.aire_acondicionado, v.cantidad_duenos, v.papeles, v.llaves, v.color, v.placa_ultimo_digito,
         v.condicion_tags
  from public.vehiculos v
  where v.id = p_id and v.estado = 'vendido';
$$;

revoke all on function public.vehiculo_vendido(uuid) from public, anon, authenticated;
grant execute on function public.vehiculo_vendido(uuid) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
