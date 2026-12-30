import Image from "next/image";
import Link from "next/link";
import { Car, Check } from "lucide-react";
import { mejores } from "@/lib/comparar-logica";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  PAPELES_OPCIONES,
  TRANSMISIONES,
} from "@/lib/constants";
import { cn, FOCO, formatearKm, formatearPrecio, mesAnio, urlImagen } from "@/lib/utils";
import { nombreVendedor } from "@/lib/vendedor-logica";
import type { Concesionario, Vendedor } from "@/lib/vendedores";
import type { Vehiculo } from "@/types/vehiculo";

export type AutoComparado = Omit<Vehiculo, "whatsapp" | "descripcion">;

type Fila = { nombre: string; valores: (string | null)[]; gana?: boolean[]; enlaces?: (string | null)[] };

const etiqueta = (opciones: readonly { value: unknown; label: string }[], valor: unknown) =>
  opciones.find((o) => o.value === valor)?.label ?? null;

export function TablaComparar({
  autos,
  vendedores,
  concesionarios,
}: {
  autos: AutoComparado[];
  vendedores: Map<string, Vendedor>;
  concesionarios: Map<string, Concesionario>;
}) {
  const columnas = { gridTemplateColumns: `repeat(${autos.length}, minmax(0, 1fr))` };

  const grupos: { titulo: string; filas: Fila[] }[] = [
    {
      titulo: "Números",
      filas: [
        { nombre: "Precio", valores: autos.map((a) => formatearPrecio(a.precio_usd)), gana: mejores(autos.map((a) => a.precio_usd), "menor") },
        { nombre: "Año", valores: autos.map((a) => String(a.anio)), gana: mejores(autos.map((a) => a.anio), "mayor") },
        { nombre: "Kilometraje", valores: autos.map((a) => (a.km === null ? null : formatearKm(a.km))), gana: mejores(autos.map((a) => a.km), "menor") },
      ],
    },
    {
      titulo: "Confianza",
      filas: [
        { nombre: "Documentos", valores: autos.map((a) => etiqueta(PAPELES_OPCIONES, a.papeles)) },
        { nombre: "Dueños", valores: autos.map((a) => etiqueta(CANTIDAD_DUENOS, a.cantidad_duenos)) },
        { nombre: "Cauchos", valores: autos.map((a) => etiqueta(ESTADO_CAUCHOS, a.estado_cauchos)) },
        { nombre: "Aire", valores: autos.map((a) => etiqueta(AIRE_ACONDICIONADO, a.aire_acondicionado)) },
        { nombre: "Llaves", valores: autos.map((a) => etiqueta(LLAVES_OPCIONES, a.llaves)) },
        { nombre: "Transmisión", valores: autos.map((a) => etiqueta(TRANSMISIONES, a.transmision)) },
        {
          nombre: "Detalles",
          valores: autos.map((a) => CONDICION_TAGS.filter((t) => a.condicion_tags.includes(t.value)).map((t) => t.label).join(", ") || null),
        },
      ],
    },
    {
      titulo: "Quién vende",
      filas: [
        {
          nombre: "Vendedor",
          valores: autos.map((a) => {
            const c = concesionarios.get(a.user_id);
            if (c) return `${c.nombre} (${c.verificado ? "concesionario verificado" : "concesionario"})`;
            return nombreVendedor(vendedores.get(a.user_id) ?? null, null);
          }),
          enlaces: autos.map((a) => (vendedores.has(a.user_id) ? `/vendedores/${a.user_id}` : null)),
        },
        { nombre: "En KARRO desde", valores: autos.map((a) => { const v = vendedores.get(a.user_id); return v ? mesAnio(v.miembro_desde) : null; }) },
        { nombre: "Autos activos", valores: autos.map((a) => vendedores.get(a.user_id)?.activos.toString() ?? null) },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-2" style={columnas}>
        {autos.map((a) => {
          const foto = urlImagen(a.imagenes[0], "f_auto,q_auto,c_fill,w_400,h_300");
          return (
            <li key={a.id} className="min-w-0">
              <Link href={`/autos/${a.id}`} className={cn("flex min-h-[44px] flex-col gap-1 rounded-lg", FOCO)}>
                <span className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-card-2">
                  {foto ? <Image src={foto} alt="" fill unoptimized className="object-cover" /> : <Car size={24} className="text-mute" aria-hidden="true" />}
                </span>
                <span className="text-sm font-bold break-words text-fg">
                  {a.marca} {a.modelo}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {grupos.map(({ titulo, filas }) => (
        <section key={titulo} aria-label={titulo}>
          <h2 className="border-b border-line pb-2 text-base font-bold text-fg">{titulo}</h2>
          {filas.map((fila) => (
            <div key={fila.nombre} className="border-b border-line py-2">
              <h3 className="text-xs text-mute">{fila.nombre}</h3>
              <ul className="mt-1 grid gap-2" style={columnas}>
                {fila.valores.map((valor, i) => (
                  <li
                    key={autos[i].id}
                    className={cn("min-w-0 text-sm break-words", fila.gana?.[i] ? "font-bold text-good" : valor ? "text-fg" : "text-mute")}
                  >
                    <span className="sr-only">
                      {autos[i].marca} {autos[i].modelo}:{" "}
                    </span>
                    {valor && fila.enlaces?.[i] ? (
                      <Link
                        href={fila.enlaces[i]}
                        className={cn("inline-flex min-h-[44px] max-w-full items-center rounded-lg underline underline-offset-4", FOCO)}
                      >
                        <span className="min-w-0 break-words">{valor}</span>
                      </Link>
                    ) : (
                      (valor ?? "Sin dato")
                    )}
                    {fila.gana?.[i] && (
                      <>
                        <Check size={14} className="ml-1 inline" aria-hidden="true" />
                        <span className="sr-only"> (mejor)</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
