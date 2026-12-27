# KARRO: contexto del proyecto (léelo completo antes de escribir código)

> Precedencia: Código real y seguridad > `superpowers` > `founder-construct-engine` > `frontend-design` > `contexto.md`.
> Regla de cierre: Ninguna fase (F0–F7) se marca como completada con mocks, sin validar auth/RLS ni sin prueba en viewport móvil (375px).

## 1. Visión y filosofía del MVP
KARRO es un marketplace automotriz para Venezuela: rápido, interactivo y directo.
- **Objetivo:** que cualquier persona pueda publicar, eliminar, ver, comparar y elegir vehículos sin fricción, desde el celular, que sepan que es un lugar de confiar.
- **Regla de oro:** si una función no aporta directamente a buscar o publicar un auto rápido, **no entra al MVP**.
- Cero formularios tediosos, navegación fluida, decisiones rápidas, animaciones intuitivas, todo seguro.
- **Definición de terminado:** publicar un auto en menos de 60 segundos desde un celular.
- Moneda de precios: USD. Idioma de la interfaz: español.
- Roles desde el inicio: **particular** y **concesionario** (misma cuenta, campo `tipo` en el perfil; el concesionario muestra una insignia). `tipo` cambia a concesionario al completar los datos del negocio (trigger de la 008) o desde el dashboard; nunca desde el cliente.
- **0 cuotas, 0 financiamiento y 0 pagos dentro de la página.** La cuenta de concesionario es gratis y se activa al instante con un formulario.

## 2. Stack obligatorio (no cambiar sin preguntar)
- **Next.js** (App Router, carpeta `src/app`), TypeScript.
- **Tailwind CSS**, mobile-first, utilidades directas.
- **Supabase**: PostgreSQL + Auth (`@supabase/supabase-js` y `@supabase/ssr` para sesión con cookies).
- **Cloudinary**: subida directa desde el cliente con *upload preset unsigned*; en Supabase solo se guarda la URL.
- **Vercel**: despliegue.
- Librerías extra permitidas: `zod`, `browser-image-compression`, `lucide-react`. Cualquier otra, preguntar antes.
- **Prohibido en el MVP:** ORMs (Prisma/Drizzle), Redux/Zustand, Docker, panel de admin, pagos, tests extensos.
- **Higiene de migración:** verificar que no queden residuos de iteraciones anteriores (MongoDB, Railway, variables huérfanas o endpoints sin uso) antes de cerrar el MVP.

## 3. Identidad visual (estilo Binance: oscuro, denso, números protagonistas)
- Mobile-first: diseñar para 375px y escalar. Botones y áreas táctiles de mínimo 44px.
- Fondo casi negro, superficies grises oscuras, **naranja fuerte** solo para acciones y acentos.
- Tipografía: Inter (o system-ui). Precios y números en peso bold, tamaño grande.
- Esquinas `rounded-lg`/`rounded-xl`, bordes finos `border-line`, sin sombras pesadas ni degradados.
- Navegación móvil: barra inferior fija con 4 ítems: Explorar, Comparar, **Publicar** (botón central naranja), Mis autos.
- Botón primario: fondo `brand` con texto negro. Botón secundario: borde `line`, texto `fg`.
- En el comparador, resaltar en verde el mejor valor de cada fila (precio más bajo, año más nuevo, km más bajo).
- Estados vacíos y de carga siempre diseñados (skeletons oscuros, no spinners genéricos).

Tokens (Tailwind v4, en `src/app/globals.css`):
```css
@import "tailwindcss";

@theme {
  --color-ink: #0b0b0c;        /* fondo */
  --color-card: #16171a;       /* tarjetas */
  --color-card-2: #1f2125;     /* inputs, hover */
  --color-line: #2b2e33;       /* bordes */
  --color-brand: #ff6a00;      /* naranja principal */
  --color-brand-hover: #ff8126;
  --color-fg: #eaecef;         /* texto principal */
  --color-mute: #8b929c;       /* texto secundario */
  --color-good: #2ebd85;
  --color-bad: #f6465d;
  --font-sans: "Inter", system-ui, sans-serif;
}

body { background: var(--color-ink); color: var(--color-fg); }
```
Uso: `bg-ink`, `bg-card`, `border-line`, `bg-brand`, `text-fg`, `text-mute`, `text-good`.

## 4. Funcionalidades core (en este orden de prioridad)
1. **Publicar (3 pasos, un solo componente cliente con estado local):**
   - Paso 1: marca, modelo, año, precio, km, transmisión, combustible, ciudad. Usar selects y chips, mínimo texto libre.
   - Paso 2: fotos (hasta 8; 16 si la cuenta es de concesionario). Comprimir en el cliente antes de subir. Subir a Cloudinary en paralelo con barra de progreso. La primera foto es la portada.
   - Paso 3: WhatsApp de contacto (prellenado desde el perfil) y descripción opcional. Publicar.
2. **Explorar:** grilla de tarjetas con filtros en tiempo real (precio, año, marca, ciudad). El estado de los filtros vive en la URL (`?marca=toyota&precio_max=15000`). Paginación con "cargar más".
3. **Comparar:** hasta 3 vehículos lado a lado. Selección con un botón en cada tarjeta. IDs guardados en `localStorage` y reflejados en la URL (`/comparar?ids=a,b,c`).
4. **Ficha del vehículo:** galería deslizable, especificaciones clave, insignia de concesionario si aplica, botón fijo "Contactar por WhatsApp" (`https://wa.me/<numero>?text=...` con el nombre del auto).
5. **Mis autos:** lista propia con botón eliminar (confirmación simple), marcar como vendido y editar (incluye agregar, quitar y reordenar fotos).
6. **Concesionarios:** alta inmediata desde el modal, insignia en tarjetas, ficha y perfil, y tasa de cierre histórica en la ficha y en el perfil. Reglas en la sección 6.

## 5. Estructura de carpetas
```text
karro/
├─ CLAUDE.md                  # @contexto.md + orden de skills + regla anti-mocks
├─ contexto.md                # este archivo
├─ .env.example
├─ .env.local                 # NO se sube a git
├─ next.config.ts
├─ supabase/
│  ├─ schema.sql              # esquema + RLS (sección 6)
│  └─ 001…008_*.sql           # migraciones, en orden y una sola vez
└─ src/
   ├─ app/
   │  ├─ layout.tsx           # fuente, tema, barra inferior
   │  ├─ globals.css          # tokens
   │  ├─ page.tsx             # Explorar (Server Component + filtros)
   │  ├─ autos/[id]/page.tsx  # Ficha
   │  ├─ comparar/page.tsx
   │  ├─ publicar/page.tsx    # requiere sesión
   │  ├─ mis-autos/page.tsx   # requiere sesión
   │  ├─ login/page.tsx
   │  └─ auth/callback/route.ts
   ├─ components/
   │  ├─ layout/              # BottomNav, Header
   │  ├─ autos/               # AutoCard, AutoGrid, Filtros, Galeria, BotonWhatsApp, TablaComparar
   │  ├─ publicar/            # Wizard, Paso1Datos, Paso2Fotos, Paso3Contacto
   │  └─ ui/                  # Button, Input, Select, Chip, Skeleton
   ├─ lib/
   │  ├─ supabase/            # client.ts, server.ts
   │  ├─ cloudinary.ts        # subirImagen(file) -> url
   │  ├─ validators.ts        # esquemas zod
   │  └─ utils.ts             # formatearPrecio, urlWhatsApp
   ├─ types/vehiculo.ts
   └─ proxy.ts               # refresca sesión (en Next 15 o anterior se llama middleware.ts)
```

## 6. Base de datos (`supabase/schema.sql`)
```sql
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
```
- Borrado: se elimina la fila. Las imágenes huérfanas en Cloudinary se limpian más adelante (no es prioridad del MVP).
- Las consultas usan el cliente de Supabase directamente; la seguridad la imponen las políticas RLS, no el código del cliente.
- Estados del MVP: `vehiculos.estado` usa `activo` y `vendido` de forma intencional (no exigir `borrador` ni `pausado` en el MVP).

### Límites por tipo de cuenta (`007_concesionarios.sql`)
| | Particular | Concesionario |
|---|---|---|
| Fotos por vehículo | 8 | 16 |
| Publicaciones cada 24 h | 5 | 25 |
| Insignia | ninguna | `Concesionario`; `Concesionario verificado` cuando KARRO lo aprueba |

- Los impone la base con triggers (`limites_cuenta()`). `src/lib/constants.ts` es su espejo para la interfaz: si cambia uno, cambiar el otro.
- `vehiculos_metricas_log`: una fila por auto publicado, para siempre. Borrar un anuncio no libera cupo diario ni mejora la tasa de cierre. Sin acceso para `anon` ni `authenticated`.
- Tasa de cierre = vendidos / publicados de toda la vida de la cuenta. Las ventas las declara el vendedor: la interfaz debe decirlo siempre.
- Lectura: `perfiles_publicos` (totales, solo concesionarios) y `mis_estadisticas()` (los propios).
- No volver a ejecutar 001, 005 ni 007 después de 008.

### Alta y verificación de concesionarios (`008_concesionarios_autoservicio.sql`)
- `negocios_concesionario`: una fila por cuenta con los datos del negocio. Crearla activa la cuenta al instante; exige correo confirmado.
- La insignia verde es manual y no depende de las ventas: Table Editor > `negocios_concesionario` > `verificacion` = `aprobada` o `rechazada` (con `motivo_rechazo` opcional, que el dueño ve).
- El RIF solo se pide para verificar, y un RIF verifica una sola cuenta. Cambiar nombre comercial o RIF quita la insignia y vuelve a `pendiente`.
- Públicos (vista `perfiles_publicos`): nombre, ciudad, modalidad, experiencia, dirección o zona y mapa. Privados: RIF, responsable, WhatsApp y enlace.
- Desactivar: `perfiles.tipo` = `particular`. La persona no puede reactivarla.
- `solicitudes_concesionario` (007) quedó en desuso y ya no recibe filas.

## 7. Variables de entorno (`.env.example`)
```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=karro_unsigned
```
Nunca usar la `service_role` key en el cliente ni subirla al repositorio.

## 8. Reglas de código
- **Server Components por defecto.** Usar `"use client"` solo para interactividad (filtros, wizard, selección de comparador, galería).
- **Imágenes:** usar `<Image />` de Next con URLs de Cloudinary. Configurar en `next.config.ts`:
  ```ts
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/<CLOUD_NAME>/**" }] }
  ```
  Pedir transformaciones en la URL (`/upload/f_auto,q_auto,w_800/...`) para tarjetas y `w_1600` para la galería.
- **Subida a Cloudinary:** `fetch` directo a `https://api.cloudinary.com/v1_1/<cloud>/image/upload` con `FormData` (`file`, `upload_preset`). Nada de pasar archivos por el servidor de Next.
- **Invariantes de upload/media:** validar MIME y tamaño en el cliente antes de subir, restringir carpeta/tamaño/formatos en el `upload_preset` de Cloudinary y validar URLs de `imagenes` antes de persistir.
- **Validación:** esquemas `zod` en `lib/validators.ts`, reutilizados en el wizard.
- **Simplicidad:** componentes pequeños y modulares, sin abstracciones prematuras. Si hay una forma más simple con herramientas nativas de Supabase o Tailwind, usar esa.
- Nombres de tablas, columnas y textos de interfaz en español; nombres de componentes y funciones en español o inglés, pero consistentes.
- Antes de cada fase: explicar en 3 líneas lo que se va a hacer. Después: probar en viewport móvil y hacer commit.

## 9. Plan de fases (marcar al terminar cada una)
- [ ] **F0.** Proyecto base: tokens, fuente, layout, BottomNav, deploy vacío en Vercel. *(Cierre: 375px OK + commit)*
- [ ] **F1.** Supabase: ejecutar `schema.sql`, clientes (`client.ts`, `server.ts`), `proxy.ts`, login con magic link o Google. *(Cierre: sesión real + RLS anónimo vs. autenticado + commit)*
- [ ] **F2.** Publicar: wizard de 3 pasos, compresión y subida a Cloudinary, inserción en `vehiculos`. *(Cierre: alta real en BD + validaciones MIME/tamaño + commit)*
- [ ] **F3.** Explorar: grilla, filtros en URL, skeletons, "cargar más". *(Cierre: sin mocks + 375px OK + commit)*
- [ ] **F4.** Ficha del vehículo con galería y botón de WhatsApp. *(Cierre: datos reales + 375px OK + commit)*
- [ ] **F5.** Comparador de hasta 3 autos. *(Cierre: sync URL/localStorage + 375px OK + commit)*
- [ ] **F6.** Mis autos: eliminar y marcar como vendido, insignia de concesionario. *(Cierre: ownership/RLS verificado + 375px OK + commit)*
- [ ] **F6b.** Concesionarios: límites por cuenta, alta, verificación, insignias y tasa de cierre. *(Cierre: 007 y 008 ejecutadas en Supabase + prueba con una cuenta real + commit)*
- [ ] **F7.** Pulido: estados vacíos, errores, metadatos y Open Graph para compartir por WhatsApp, 10 a 15 autos reales de prueba, sin residuos de stacks previos.

## 10. Fuera del MVP (no implementar aunque parezca fácil)
Anuncios pagos, suscripciones de concesionarios, comparador por confiabilidad/repuestos, servicios financieros, chat interno, notificaciones, panel de admin, favoritos, reseñas.