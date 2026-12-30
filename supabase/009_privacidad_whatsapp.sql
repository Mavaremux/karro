-- KARRO · 009: el WhatsApp de un anuncio solo se lee con sesión. Idempotente.
-- Ejecutar DESPUÉS de 010 y JUSTO DESPUÉS del deploy: el código anterior pide whatsapp sin sesión.
-- Una columna nueva en vehiculos no la verá anon hasta añadirla a este grant.
begin;

revoke select on public.vehiculos from anon;
grant select (id, user_id, marca, modelo, anio, precio_usd, km, transmision, combustible,
  ciudad, descripcion, imagenes, estado, created_at, estado_cauchos, aire_acondicionado,
  cantidad_duenos, papeles, llaves, color, placa_ultimo_digito, condicion_tags)
  on public.vehiculos to anon;

commit;

notify pgrst, 'reload schema';
