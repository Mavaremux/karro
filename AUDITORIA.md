# Auditoría de producción KARRO

Dec 25, 2026 · @Sophia Bartola

**Veredicto: no lances todavía.** Un vendedor puede publicar, pero nadie puede ver su auto ni contactarlo: Explorar, Ficha, Comparar y Mis autos no existen. Además, el correo de acceso solo llegará a tu equipo si sigues con el SMTP por defecto de Supabase, y el paso de fotos entra en un bucle que consume casi todo el procesador.

## Estado real por fase

Ninguna fase cumple tu criterio de cierre. F2 publica de verdad pero con fallos, y F3 a F5 son pantallas de “Próximamente”.

| Fase | Estado real | Evidencia en código | Riesgos | Criterio de cierre |
| --- | --- | --- | --- | --- |
| F0 Base | Parcial | Tokens en `globals.css` L3-15, Inter en `layout.tsx` L7-11, `BottomNav.tsx` L11-31. Compila; publicar no desborda a 375px | \[CONFIRMADO\] `maximumScale: 1` bloquea el zoom (`layout.tsx` L21); la barra no respeta el área segura del iPhone. \[VACÍO CRÍTICO\] deploy y commits: el zip no trae `.git` ni URL | URL de Vercel probada a 375px y commit |
| F1 Supabase | Conectado con fallos | `client.ts`, `server.ts`, `proxy.ts` L8-36 (correcto para Next 16.5). Anónimo en `/publicar` y `/mis-autos` recibe 307 a `/login` | \[CONFIRMADO\] sin GRANT y perfiles públicos (`schema.sql` L46); sin cerrar sesión; `LoginForm.tsx` ignora `?error=auth`; redirect abierto en `auth/callback/route.ts` L11-17 | Migración aplicada, login con un correo ajeno al equipo y prueba anónimo vs. autenticado en tu Supabase |
| F2 Publicar | Conectado con fallos | Insert real en `Wizard.tsx` L62-75; compresión y subida en `cloudinary.ts` L39-80 | \[CONFIRMADO\] bucle infinito, cola que se traba, teléfono mal guardado, error en JSON crudo, `perfiles.whatsapp` nunca se guarda (solo se lee en `publicar/page.tsx` L22-26), sin barra de progreso | Parche aplicado y alta real desde un teléfono en menos de 60 s |
| F3 Explorar | No iniciado | `app/page.tsx` L1-16 es un texto fijo; `components/autos/` solo tiene `.gitkeep` | \[CONFIRMADO\] todo lo publicado es invisible | Grilla desde Supabase, filtros en la URL, skeletons, “cargar más”, 375px |
| F4 Ficha | No iniciado | No existe `app/autos/[id]/`; `urlWhatsApp` (`utils.ts` L25-29) no se usa | \[CONFIRMADO\] el comprador no puede contactar | Galería (`w_1600`), insignia y enlace `wa.me` válido con datos reales |
| F5 Comparar | No iniciado | `app/comparar/page.tsx` es un texto fijo | Es tu diferenciador, pero depende de F3 y F4 | Hasta 3 autos, `localStorage` + URL, resalte `good` |
| F6 Mis autos | No iniciado (solo protección) | `mis-autos/page.tsx` L5-23: exige sesión y muestra texto fijo | \[CONFIRMADO\] la pantalla de éxito envía aquí (`Wizard.tsx` L106-110) y no se puede borrar ni marcar vendido | Lista propia, borrar con confirmación, vendido; RLS comprobada |
| F7 Pulido | No iniciado | Solo título y descripción; no hay `error.tsx`, `loading.tsx` ni `not-found.tsx`; README y `public/*.svg` de plantilla | \[CONFIRMADO\] sin Open Graph, los enlaces compartidos por WhatsApp no llevan foto del auto | OG, estados de error y vacío, 10 a 15 autos reales |

## Seguridad, backend y media

Tus políticas RLS de propiedad están bien: nadie edita ni borra autos ajenos. Los huecos están en los permisos, en los datos públicos y en que las validaciones solo viven en el navegador.

### RLS y permisos

RLS decide qué filas ve cada quien; un GRANT decide si el rol puede tocar la tabla. Ataqué `schema.sql` en un Postgres 16 local, antes y después de la migración `001_endurecer.sql`.

| Ataque | Hoy | Con la migración |
| --- | --- | --- |
| Anónimo lee nombre y teléfono de todos los perfiles | Lo consigue | Denegado |
| Usuario pone `created_at` en 2099 (anuncio fijado arriba) | Aceptado | Denegado |
| Usuario guarda una imagen ajena y “hola” como teléfono | Aceptado | Rechazado |
| Usuario se pone la insignia de concesionario | Lo consigue | Denegado |
| Otro usuario edita o borra tu auto | 0 filas | 0 filas |
| Anónimo publica, o alguien publica a tu nombre | Rechazado | Rechazado |

- **\[CONFIRMADO en el repo\] \[POR VALIDAR en tu proyecto\] `schema.sql` no tiene ningún GRANT.** Supabase [dejó de darlos automáticamente](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically): desde el 30 de mayo en proyectos nuevos y desde el 30 de octubre para tablas nuevas en los existentes. Sin ellos, toda consulta falla con `42501`, y el Wizard oculta la causa (`Wizard.tsx` L77-78). La columna “Hoy” supone que tus tablas sí los tienen.

Para saberlo, corre esto en el SQL Editor:

```sql
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('perfiles','vehiculos')
  and grantee in ('anon','authenticated')
order by 1, 2, 3;
```

### Autenticación

- **\[CONFIRMADO en documentación\]** El SMTP por defecto de Supabase [solo envía a miembros de tu equipo, 2 correos por hora](https://supabase.com/docs/guides/auth/auth-smtp). **\[VACÍO CRÍTICO\]** no sé si ya configuraste uno propio.
- **\[INFERIDO / POR VALIDAR\]** El enlace mágico falla si se abre en un navegador distinto al que lo pidió, y Google suele bloquear su login dentro del navegador de Instagram.
- **\[CONFIRMADO\]** No existe cerrar sesión en ninguna pantalla. Grave en teléfonos prestados.
- **\[CONFIRMADO, con verificador simulado\]** `?next=@evil.example` redirige fuera de tu dominio. Explotarlo exige un código de acceso válido, así que el riesgo es bajo. Corregido en el parche.
- Correcto: `/publicar` y `/mis-autos` se protegen en el servidor, y `proxy.ts` refresca la sesión con `getUser()`.

### Cloudinary y fotos

- **\[CONFIRMADO, correcto\]** MIME y tamaño se validan antes de comprimir (`cloudinary.ts` L29-37). Dos JPG con GPS se subieron sin GPS.
- **\[CONFIRMADO\]** `validators.ts` L15-18 solo exige el dominio `res.cloudinary.com`: vale cualquier cuenta. La migración fija `dyastpf2c`; cámbialo si no es tu cloud name.
- **\[CONFIRMADO\]** La compresión descarga código desde `cdn.jsdelivr.net` al usarse. Si ese dominio falla, igual comprime (probado).
- **\[CONFIRMADO\]** No hay transformaciones `w_800` ni `w_1600`; entran con F3 y F4.
- **\[VACÍO CRÍTICO\]** El preset unsigned permite subir a cualquiera que lea tu código público. Fija en Cloudinary carpeta, formatos (jpg, png, webp) y una transformación de entrada `c_limit,w_1600`.
- **\[VACÍO CRÍTICO\]** Confirma que existe el preset `karro_unsigned` y que las 2 variables de Cloudinary están en Vercel. Tras cambiarlas hay que redesplegar (`next.config.ts` las lee al compilar).

### Higiene

- Sin restos de MongoDB, Railway, ORMs, Redux o Docker. No hay `service_role` en el código y `.env.example` está completo.
- Dependencias dentro de tu lista (`@tailwindcss/turbopack` es de compilación). `npm audit`: 0 vulnerabilidades. TypeScript y ESLint limpios.
- Los 4 `"use client"` están justificados.
- El Founder Engine no está en la raíz sino en `.claude/skills/founder-construct-engine/SKILL.md`, con el Markdown escapado (empieza con `\---`), así que su cabecera no se interpreta.
- Las carpetas `frontend-design/` y `superpowers/` vienen vacías, y `CLAUDE.md` solo importa `contexto.md`.

## Cierre operativo

Ruta hasta el 31: cerrar el ciclo publicar → ver → contactar, y dejar el comparador para después.

### Pre-mortem de los primeros 30 días

| Fallo | Causa raíz | Señal temprana | Cortafuegos |
| --- | --- | --- | --- |
| Nadie entra | SMTP por defecto; enlace abierto en otro navegador | Casi no aparecen usuarios nuevos; error “Email address not authorized” | SMTP propio, probado con un correo ajeno; Google como segunda vía |
| Se abandona en las fotos | Bucle en el paso 2, señal inestable y \[INFERIDO\] pestaña que se recarga al abrir la cámara y borra el formulario | Cuentas creadas sin ninguna publicación | Parche; probar en un Android modesto con datos móviles |
| No llegan contactos | Número local sin el 58 produce un `wa.me` inválido | Vendedores dicen que nadie les escribe | Normalización del parche y la migración |

### Secuencia de cierre

| Fecha | Entrega | Se cierra cuando |
| --- | --- | --- |
| 26 dic | Configuración, parche y migración | Un correo ajeno entra y publica de verdad |
| 27 dic | F3 Explorar | Un anónimo ve ese auto a 375px |
| 28 dic | F4 Ficha y WhatsApp | El botón abre el chat correcto |
| 29 dic | F6 Mis autos y cerrar sesión | Borrado o vendido desaparece de Explorar |
| 30 dic | `frontend-design` sobre F3, F4 y F6, más F7 mínimo (OG, errores, zoom, botones de 44px) | El enlace muestra vista previa en WhatsApp |
| 31 dic | 10 a 15 autos reales y lanzamiento entre conocidos | Llega el primer contacto |

`frontend-design` entra el 30, cuando las vistas ya leen datos reales. Entre lo que debe corregir: el botón “Quitar foto” mide 32px y tapa parte del mensaje de error.

**Lo que sacrifico: F5.** El comparador es tu diferenciador, pero sin inventario no hay qué comparar. Con 1 a 2 horas diarias tendrías 6 a 12 horas en total, muy justo. Si el 29 no están F3 y F4, mueve la fecha antes que lanzar sin contacto.

### Tres fixes para las próximas 24 horas

Antes, en los paneles (sin código): SMTP propio en Supabase, preset de Cloudinary y variables en Vercel. Despliega el parche **antes** de la migración, porque la base rechazará los teléfonos sin normalizar.

```powershell
git checkout -b cierre-fixes
git apply --ignore-whitespace karro-fixes.patch
npm run build
```

| Fix | Archivo y cambio | Prueba |
| --- | --- | --- |
| 1. Paso de fotos | `Wizard.tsx`: callback estable. `Paso2Fotos.tsx`: la cola se deriva del estado | Paso 2 quieto: CPU cerca de 0 en el Performance monitor de Chrome. En modo avión con 6 fotos, ninguna queda “En cola” |
| 2. Base de datos | `supabase/001_endurecer.sql`: GRANT, perfiles privados y reglas en la base | Los dos `curl` de abajo |
| 3. WhatsApp | `lib/validators.ts`: normaliza a formato `58...` (va en el parche) | Publica con `0424 1234567` y en la tabla queda `584241234567` |

Con la URL y la anon key de tu proyecto:

```bash
# Debe fallar con "permission denied"
curl "$SUPABASE_URL/rest/v1/perfiles?select=*" -H "apikey: $ANON_KEY"
# Debe devolver los autos activos
curl "$SUPABASE_URL/rest/v1/vehiculos?select=id,marca" -H "apikey: $ANON_KEY"
```

## Cómo se verificó

El parche compila y corrige lo que se midió, en un entorno simulado. No he probado contra tu Supabase, tu Cloudinary, Vercel ni un teléfono físico.

| Medición (Chromium a 375px) | Antes | Con el parche |
| --- | --- | --- |
| Renders en 2 s sin tocar nada, paso 2 | 45.659 | 0 |
| Procesador ocupado en reposo, paso 2 | 98% | 0% |
| Cortes de señal que dejan fotos trabadas | 1 de 3 | 0 de 10 |
| Teléfono guardado al escribir `0424-1234567` | `0424-1234567` | `584241234567` |
| Error al escribir letras en WhatsApp | JSON crudo | “Usa solo números en el WhatsApp” |

Supabase y Cloudinary se simularon; la RLS se probó en Postgres 16 con una autenticación simulada. En la copia de compilación reemplacé la fuente Inter, porque mi entorno bloquea Google Fonts. Tu repositorio no se modificó.

Fuentes: [cambio de GRANT en Supabase](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically) y [SMTP de Supabase Auth](https://supabase.com/docs/guides/auth/auth-smtp).

## Revisión del 25 dic (sobre `f1b224c`, ya en producción)

El contenido de arriba describe el estado anterior a F3, F4 y F6.

### Corregido en este bloque
- `maximumScale: 1` bloqueaba el zoom; la barra inferior ignoraba el área segura del iPhone.
- Sesión vencida en Mis autos: el `catch` se tragaba la redirección a `/login`.
- "Marcar como vendido" no pedía confirmación y no se puede revertir.
- Errores de publicar aparecían fuera de la vista; varios mensajes de validación salían en inglés.
- La ficha armaba `wa.me` sin validar el número.
- Botones de fotos de 32px; 404 en inglés; texto "Fase 5" visible en Comparar.

### Comprobado contra producción como anónimo
- `perfiles`: denegado. `perfiles_publicos` (002 aplicada): lectura sí, escritura denegada.
- `vehiculos`: actualizar y borrar, denegado.

### Pendiente
- Probar con dos cuentas reales que una no puede editar ni borrar autos de la otra.
- Restringir el preset `karro_unsigned` en Cloudinary (carpeta, formatos, tamaño).
- `perfiles.whatsapp` nunca se guarda, así que el WhatsApp no llega prellenado.
- Sin `global-error.tsx`; las fotos borradas quedan en Cloudinary.
- F5 (comparador) sin construir. F7: faltan los 10 a 15 autos reales.
