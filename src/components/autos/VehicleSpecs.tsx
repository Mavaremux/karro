import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  COMBUSTIBLES,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
  TRANSMISIONES,
} from "@/lib/constants";
import { formatearKm } from "@/lib/utils";
import type { VehicleDetail } from "@/types/vehiculo";
import { VehicleSectionNav } from "./VehicleSectionNav";

type Dato = { nombre: string; valor: string };

/** Etiqueta en español de un valor guardado, o null si no se especificó. */
function etiqueta(opciones: readonly { value: unknown; label: string }[], valor: unknown): string | null {
  return opciones.find((o) => o.value === valor)?.label ?? null;
}

/** Descarta lo que el vendedor no indicó: la ficha nunca rellena huecos. */
function datos(filas: [string, string | null][]): Dato[] {
  return filas.flatMap(([nombre, valor]) => (valor ? [{ nombre, valor }] : []));
}

export function VehicleSpecs({ vehiculo }: { vehiculo: VehicleDetail }) {
  const tags = vehiculo.condicion_tags;

  const clave = datos([
    ["Año", String(vehiculo.anio)],
    ["Kilometraje", vehiculo.km !== null ? formatearKm(vehiculo.km) : null],
    ["Transmisión", etiqueta(TRANSMISIONES, vehiculo.transmision)],
    ["Ubicación", vehiculo.ciudad],
  ]);
  const especificaciones = datos([
    ["Combustible", etiqueta(COMBUSTIBLES, vehiculo.combustible)],
    ["Transmisión", etiqueta(TRANSMISIONES, vehiculo.transmision)],
    ["Color exterior", vehiculo.color],
  ]);
  const documentacion = datos([
    ["Dueños previos", etiqueta(CANTIDAD_DUENOS, vehiculo.cantidad_duenos)],
    ["Documentos", etiqueta(PAPELES_OPCIONES, vehiculo.papeles)],
    ["Llaves disponibles", etiqueta(LLAVES_OPCIONES, vehiculo.llaves)],
    ["Placa", vehiculo.placa_ultimo_digito ? `Termina en ${vehiculo.placa_ultimo_digito}` : null],
  ]);
  const estado = datos([
    ["Cauchos", etiqueta(ESTADO_CAUCHOS, vehiculo.estado_cauchos)],
    ["Aire acondicionado", etiqueta(AIRE_ACONDICIONADO, vehiculo.aire_acondicionado)],
    ["Motor", tags.includes("motor_hecho") ? "Hecho o nuevo" : null],
    ["Caja", tags.includes("caja_hecha") ? "Hecha o nueva" : null],
  ]);
  // Motor y caja ya salen arriba.
  const reportados = CONDICION_TAGS.filter(
    ({ value }) => tags.includes(value) && value !== "motor_hecho" && value !== "caja_hecha"
  );

  const hayEstado = estado.length > 0 || reportados.length > 0;
  const secciones = [
    { id: "resumen", titulo: "Resumen", visible: true },
    { id: "especificaciones", titulo: "Especificaciones", visible: especificaciones.length > 0 },
    { id: "documentacion", titulo: "Documentación", visible: documentacion.length > 0 },
    { id: "estado", titulo: "Estado", visible: hayEstado },
  ].flatMap(({ id, titulo, visible }) => (visible ? [{ id, titulo }] : []));

  return (
    // contents: la barra debe seguir pegada también junto a la sección del vendedor.
    <div className="contents">
      <VehicleSectionNav secciones={secciones} />

      <Seccion id="resumen" titulo="Resumen">
        <dl className="flex flex-wrap gap-2">
          {clave.map(({ nombre, valor }) => (
            <div key={nombre} className="rounded-lg border border-line bg-card px-3 py-2">
              <dt className="text-xs text-mute">{nombre}</dt>
              <dd className="text-sm font-bold break-words text-fg">{valor}</dd>
            </div>
          ))}
        </dl>
        {vehiculo.descripcion && (
          <p className="mt-5 max-w-[70ch] leading-relaxed whitespace-pre-line break-words text-fg">
            {vehiculo.descripcion}
          </p>
        )}
      </Seccion>

      {especificaciones.length > 0 && (
        <Seccion id="especificaciones" titulo="Especificaciones técnicas">
          <Grilla filas={especificaciones} />
        </Seccion>
      )}

      {documentacion.length > 0 && (
        <Seccion id="documentacion" titulo="Documentación y transparencia">
          <Grilla filas={documentacion} />
        </Seccion>
      )}

      {hayEstado && (
        <Seccion id="estado" titulo="Estado del vehículo">
          {estado.length > 0 && <Grilla filas={estado} />}
          {reportados.length > 0 && (
            <div className="mt-5 rounded-xl border border-line bg-card p-4">
              <h3 className="text-sm font-bold text-fg">Lo que reporta el vendedor</h3>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-fg marker:text-mute">
                {reportados.map(({ value, label }) => (
                  <li key={value}>{label}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-4 text-xs text-mute">
            Datos declarados por el vendedor. KARRO no inspeccionó este vehículo: revísalo con un mecánico
            antes de comprar.
          </p>
        </Seccion>
      )}
    </div>
  );
}

function Seccion({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    // scroll-mt: alto del Header más la barra de anclas.
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="scroll-mt-28 border-line py-8 not-first-of-type:border-t"
    >
      <h2 id={`${id}-titulo`} className="mb-4 text-xl font-bold text-fg">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Grilla({ filas }: { filas: Dato[] }) {
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-x-8">
      {filas.map(({ nombre, valor }) => (
        <div key={nombre} className="flex justify-between gap-4 border-b border-line pb-3 text-sm">
          <dt className="text-mute">{nombre}</dt>
          <dd className="min-w-0 text-right font-bold break-words text-fg">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
