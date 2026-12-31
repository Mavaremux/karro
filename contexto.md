# KARRO: contexto del proyecto (léelo completo antes de escribir código)

> Precedencia: Código real y seguridad > `superpowers` > `founder-construct-engine` > `frontend-design` > `contexto.md`.
> Regla de cierre: Ninguna fase (F0–F7) se marca como completada con mocks, sin validar auth/RLS ni sin prueba en viewport móvil (375px).

## 1. Visión y filosofía del MVP
KARRO es un marketplace automotriz para Venezuela: rápido, interactivo , minimalista, orientado en startups resolvedoras de problemas, directo.
- **Objetivo:** que cualquier persona pueda publicar, eliminar, ver, comparar y elegir vehículos sin fricción, desde el celular, que sepan que es un lugar de confiar.

- Cero formularios muy tediosos, navegación fluida, decisiones rápidas, animaciones intuitivas pero dinámicas y modernas, todo seguro.
- **Definición de terminado:** publicar un auto en menos de 60 segundos desde un celular.
- Moneda de precios: USD. Idioma de la interfaz: español.
- Roles desde el inicio: **particular** y **concesionario** (misma cuenta, campo `tipo` en el perfil; el concesionario muestra una insignia). `tipo` lo cambia la base cuando KARRO aprueba o retira la solicitud (011); nadie puede escribirlo desde la app.
- **0 cuotas, 0 financiamiento y 0 pagos dentro de la página.** La cuenta de concesionario es gratis, se solicita con un formulario y solo se activa cuando KARRO la aprueba.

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
- Navegación móvil: barra inferior fija con 4 ítems: Explorar, Comparar, **Publicar** (botón central naranja), Mis autos. Desde `lg` la barra inferior desaparece y los mismos enlaces (`components/layout/enlaces.ts`) van en una cápsula plana centrada en el Header, con "Concesionarios" al final. La página activa lleva una píldora blanca al 10% que se desliza; el naranja queda para las acciones.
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
3. **Comparar:** hasta 3 vehículos lado a lado. Sección propia en beta: se elige desde favoritos o búsqueda. IDs guardados en `localStorage` y reflejados en la URL (`/comparar?ids=a,b,c`).
4. **Ficha del vehículo:** galería deslizable, especificaciones clave, insignia de concesionario si aplica, botón fijo "Contactar por WhatsApp" o "COMPRAR" (`https://wa.me/<numero>?text=...` con el nombre del auto).
   - "Contactar y Comprar" abre una vista a pantalla completa: datos del comprador (solo el nombre es obligatorio) y confirmación con vista previa del mensaje. WhatsApp se abre con un toque de la persona. KARRO no guarda esos datos ni puede saber si el mensaje se envió: la interfaz nunca lo afirma.
   - El enlace compartido muestra una tarjeta JPG de 1200x630 (foto, precio, nombre) que arma Cloudinary: `tarjetaEnlace()` en `lib/kit.ts`. No usar `ImageResponse` para esto.
   - La historia (1080x1920) y el post (1080x1350) salen de `/autos/[id]/kit` con la fuente Satoshi. **Satoshi no va en git** (su licencia prohíbe redistribuirla): `scripts/fuentes.mjs` la descarga a `fuentes/` antes de `dev` y `build`, y sin ella el build falla. No usarla como fuente de la web ni ofrecerla para elegir. Naranja solo en el logo.
5. **Mis autos:** lista propia con botón eliminar (confirmación simple), marcar como vendido y editar (incluye agregar, quitar y reordenar fotos).
6. **Concesionarios:** solicitud desde el modal, insignia en tarjetas, ficha y perfil, y tasa de cierre histórica en la ficha y en el perfil. Reglas en la sección 6.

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
│  └─ 001…012_*.sql           # migraciones, en orden y una sola vez
└─ src/
   ├─ app/
   │  ├─ layout.tsx           # fuente, tema, barra inferior
   │  ├─ globals.css          # tokens
   │  ├─ page.tsx             # Explorar (Server Component + filtros)
   │  ├─ autos/[id]/page.tsx  # Ficha
   │  ├─ comparar/page.tsx
   │  ├─ vendedores/[id]/page.tsx # Perfil público del anunciante
   │  ├─ publicar/page.tsx    # requiere sesión
   │  ├─ mis-autos/page.tsx   # requiere sesión
   │  ├─ login/page.tsx
   │  └─ auth/callback/route.ts
   ├─ components/
   │  ├─ layout/              # BottomNav, Header
   │  ├─ autos/               # AutoCard, AutoGrid, Filtros, Galeria, BotonWhatsApp
   │  ├─ comparar/            # Comparador (ranuras), HojaElegir, Diferencias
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


```
- Borrado: se elimina la fila. Las imágenes huérfanas en Cloudinary se limpian más adelante (no es prioridad del MVP).
- Un auto vendido sale de los listados, pero su enlace sigue abriendo la ficha marcada "Vendido", sin contacto (`vehiculo_vendido(id)`, `012_vendidos_por_enlace.sql`). No abrir la política de lectura de `vehiculos` para esto: con sesión se leería el WhatsApp de quien ya vendió. Para que el enlace deje de abrir, se elimina el anuncio.
- Las consultas usan el cliente de Supabase directamente; la seguridad la imponen las políticas RLS, no el código del cliente.
- Estados del MVP: `vehiculos.estado` usa `activo` y `vendido` de forma intencional (no exigir `borrador` ni `pausado` en el MVP).

### Límites por tipo de cuenta (`007_concesionarios.sql`)
| | Particular | Concesionario |
|---|---|---|
| Fotos por vehículo | 8 | 16 |
| Publicaciones cada 24 h | 5 | 25 |
| Insignia | ninguna | `Verificado por KARRO`, verde, al aprobarse la solicitud |

- Los impone la base con triggers (`limites_cuenta()`). `src/lib/constants.ts` es su espejo para la interfaz: si cambia uno, cambiar el otro.
- `vehiculos_metricas_log`: una fila por auto publicado, para siempre. Borrar un anuncio no libera cupo diario ni mejora la tasa de cierre. Sin acceso para `anon` ni `authenticated`.
- Tasa de cierre = vendidos / publicados de toda la vida de la cuenta. Las ventas las declara el vendedor: la interfaz debe decirlo siempre.
- Lectura: `perfiles_publicos` (totales, solo concesionarios) y `mis_estadisticas()` (los propios).
- `negocios_concesionario` guarda la solicitud (`solicitudes_concesionario`, de 007, ya no se usa). RIF y enlace (Instagram o web) son obligatorios.
- **Aprobación (`011_concesionario_con_aprobacion.sql`):** toda solicitud nace `pendiente` y la cuenta sigue `particular`. `aprobada` la pasa a `concesionario`; cualquier otro estado la devuelve a `particular`. Si una aprobada cambia nombre comercial o RIF, vuelve a `pendiente` y a `particular`.
- **Cómo revisar:** Table Editor > `negocios_concesionario`, filtrar `pendiente`, comprobar el RIF y cambiar `verificacion` a `aprobada`, o a `rechazada` con `motivo_rechazo`.
- Una cuenta devuelta a particular conserva las fotos que ya tenía y puede editar o vender esos anuncios, pero no sumar fotos por encima de 8.
- No pedir fotos de documentos: la subida actual a Cloudinary es pública.
- No volver a ejecutar 001 ni 005 después de 007, ni 008 después de 011.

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
- [x] **F0.** Proyecto base: tokens, fuente, layout, BottomNav, deploy vacío en Vercel. *(Cierre: 375px OK + commit)*
- [x] **F1.** Supabase: ejecutar `schema.sql`, clientes (`client.ts`, `server.ts`), `proxy.ts`, login con magic link o Google. *(Cierre: sesión real + RLS anónimo vs. autenticado + commit)*
- [x] **F2.** Publicar: wizard de 3 pasos, compresión y subida a Cloudinary, inserción en `vehiculos`. *(Cierre: alta real en BD + validaciones MIME/tamaño + commit)*
- [x] **F3.** Explorar: grilla, filtros en URL, skeletons, "cargar más". *(Cierre: sin mocks + 375px OK + commit)*
- [x] **F4.** Ficha del vehículo con galería y botón de WhatsApp. *(Cierre: datos reales + 375px OK + commit)*
- [parcial] **F5.** Comparador de hasta 3 autos (beta). *(Cierre: sync URL/localStorage + 375px OK + commit)*
- [x] **F6.** Mis autos: eliminar y marcar como vendido, insignia de concesionario. *(Cierre: ownership/RLS verificado + 375px OK + commit)*
- [parcial] **F6b.** Concesionarios: límites por cuenta, solicitud, insignias y tasa de cierre. *(Cierre: 011 ejecutada en Supabase junto con el deploy + prueba con una cuenta real + commit)*
- [ ] **F7.** Pulido: estados vacíos, errores, metadatos y Open Graph para compartir por WhatsApp, 10 a 15 autos reales de prueba, sin residuos de stacks previos.

## 10. Fuera del MVP (no implementar aunque parezca fácil)
Anuncios pagos, suscripciones de concesionarios, servicios financieros, chat interno, notificaciones, panel de admin

## 11. Diferenciadores (aprobado el 30 dic 2026)

**Propuesta:** "Vende tu carro como un consignador, sin pagarle a uno."

| Bloque | Qué cambia en el sitio | De dónde se toma |
|---|---|---|
| Privacidad del WhatsApp | El número deja de ser legible sin sesión por la API (migración 009) | Revisión de `001_endurecer.sql` |
| Kit de venta | Desde la pantalla de éxito al publicar, Mis autos y la ficha propia: vista previa, historia, enlace y post (`KitAcciones`, igual en los dos sitios); sin calculadora | Lo que hace un consignador en Instagram |
| Perfil de vendedor | Tarjeta en la ficha para todos, vista `/vendedores/[id]` con sus autos activos, aviso de compra segura, etiquetas "Nuevo" y "Único dueño" (migración 010) | Ficha de FullCarro |
| Comparador (beta) | Sección `/comparar`: hasta 3 carros en ranuras que se llenan desde favoritos o búsqueda, primero lo que cambia y lo igual plegado, datos del vendedor con sello verde si KARRO lo verificó, cierre "¿Cuál vas a ver primero?" y enlace compartible; barra inferior de 4 ítems | §4 de este archivo |

**Reemplaza a §4.3:** no hay botón "Comparar" en cada tarjeta; la selección se hace dentro de la sección.

**Fuera:** chat interno, estado conectado, publicidad, botón Llamar.

**Pendiente antes de dar F5 por cerrada:** ejecutar 010 en Supabase, desplegar, ejecutar 009 justo después y probar en un teléfono real.
