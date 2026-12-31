"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { distancias, mejores, nombresUnicos, resumen, separarFilas } from "@/lib/comparar-logica";
import { cn, FOCO, formatearPrecio } from "@/lib/utils";
import { SelloVerificado } from "./SelloVerificado";
import type { AutoVista, DetalleAuto } from "./vista";

const numero = (n: number) => new Intl.NumberFormat("en-US").format(n);
const enMinuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

type Fila = {
  nombre: string;
  /** Lo que se compara para saber si la fila cambia. */
  claves: (string | null)[];
  valores: (string | null)[];
  /** Cómo se lee la fila cuando todos coinciden. */
  frase: (valor: string) => string;
  numeros?: { gana: boolean[]; distancia: (string | null)[] };
  enlaces?: (string | null)[];
  verificados?: boolean[];
};

function filaNumero(
  nombre: string,
  valores: (number | null)[],
  preferir: "menor" | "mayor",
  escribir: (n: number) => string,
  escribirDistancia: (n: number) => string,
  frase: Fila["frase"]
): Fila {
  return {
    nombre,
    claves: valores.map((v) => v?.toString() ?? null),
    valores: valores.map((v) => (v === null ? null : escribir(v))),
    frase,
    numeros: {
      gana: mejores(valores, preferir),
      distancia: distancias(valores, preferir).map((d) => (d === null ? null : escribirDistancia(d))),
    },
  };
}

function crearFilas(autos: (AutoVista & { detalle: DetalleAuto })[]): Fila[] {
  const texto = (nombre: string, campo: Exclude<keyof DetalleAuto, "km" | "verificado">, frase: Fila["frase"]): Fila => {
    const valores = autos.map((a) => a.detalle[campo]);
    return { nombre, claves: valores, valores, frase };
  };
  const enlaces = autos.map((a) => a.detalle.vendedorHref);

  return [
    filaNumero("Precio", autos.map((a) => a.precio_usd), "menor", formatearPrecio, (d) => `+${formatearPrecio(d)}`, (v) => v),
    filaNumero("Año", autos.map((a) => a.anio), "mayor", String, (d) => `${d} ${d === 1 ? "año" : "años"} menos`, (v) => `año ${v}`),
    filaNumero("Kilómetros", autos.map((a) => a.detalle.km), "menor", numero, (d) => `+${numero(d)}`, (v) => `${v} km`),
    texto("Documentos", "documentos", enMinuscula),
    texto("Dueños", "duenos", enMinuscula),
    texto("Cauchos", "cauchos", (v) => `cauchos: ${enMinuscula(v)}`),
    texto("Aire", "aire", (v) => `aire: ${enMinuscula(v)}`),
    texto("Llaves", "llaves", enMinuscula),
    texto("Transmisión", "transmision", enMinuscula),
    texto("Detalles", "detalles", enMinuscula),
    {
      ...texto("Vendedor", "vendedor", (v) => `vendedor: ${v}`),
      // Dos particulares sin nombre se leen igual, pero son personas distintas.
      claves: autos.map((a) => a.detalle.vendedorHref ?? a.detalle.vendedor),
      enlaces,
      verificados: autos.map((a) => a.detalle.verificado),
    },
    texto("En KARRO desde", "desde", (v) => `en KARRO desde ${v}`),
    texto("Autos activos", "activos", (v) => `${v} ${v === "1" ? "auto activo" : "autos activos"}`),
  ];
}

/** Más que la cortina de entrada, la cascada y la frase juntas. */
const FIN_ENTRADA_MS = 2200;

/** Se monta al llegar a dos autos: por eso la cascada corre una sola vez. */
export function Diferencias({ autos, rejilla }: { autos: AutoVista[]; rejilla: string }) {
  const [entrando, setEntrando] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setEntrando(false), FIN_ENTRADA_MS);
    return () => clearTimeout(t);
  }, []);

  const listos = autos.filter((a): a is AutoVista & { detalle: DetalleAuto } => a.detalle !== null);
  if (listos.length < 2) return null;

  const nombres = nombresUnicos(listos);
  const [principal, ...otras] = resumen(
    listos.map((a, i) => ({ nombre: nombres[i], precio_usd: a.precio_usd, anio: a.anio, km: a.detalle.km }))
  );
  const { distintas, iguales, sinDato } = separarFilas(crearFilas(listos));
  // Una columna por ranura, también la del auto que todavía está cargando.
  const columna = (id: string) => listos.findIndex((a) => a.id === id);

  return (
    <div data-entrando={entrando || undefined} className="flex flex-col gap-6">
      <div className="comparar-respuesta">
        <h2 className="text-2xl leading-tight font-bold text-balance break-words text-fg sm:text-3xl">{principal}</h2>
        {otras.length > 0 && <p className="mt-2 text-sm text-mute">{otras.join(" ")}</p>}
      </div>

      <div>
        {distintas.map((fila, i) => (
          <section
            key={fila.nombre}
            className="comparar-fila border-t border-line py-3"
            style={{ "--orden": Math.min(i, 5) } as React.CSSProperties}
          >
            <h3 className="text-xs text-mute">{fila.nombre}</h3>
            <ul className={cn("mt-1 grid gap-3", rejilla)}>
              {autos.map((a) => {
                const c = columna(a.id);
                return (
                  <li key={a.id} className="min-w-0">
                    {c < 0 ? (
                      <span className="block h-5 w-2/3 rounded bg-card-2" aria-label="Cargando" />
                    ) : (
                      <>
                        <span className="sr-only">{nombres[c]}: </span>
                        <Valor fila={fila} c={c} />
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        {iguales.length > 0 && (
          <details className="comparar-iguales group border-t border-line">
            <summary
              className={cn(
                "flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-sm text-fg [&::-webkit-details-marker]:hidden",
                FOCO
              )}
            >
              <span className="min-w-0 break-words">
                <span className="text-mute">Igual en los {listos.length === 2 ? "dos" : "tres"}: </span>
                {iguales.map((f) => f.frase(f.valores[0]!)).join(", ")}
              </span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 text-mute transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <dl className="comparar-iguales-lista grid grid-cols-2 gap-x-3 gap-y-3 pt-2 pb-4 sm:grid-cols-3">
              {iguales.map((f) => (
                <div key={f.nombre} className="min-w-0">
                  <dt className="text-xs text-mute">{f.nombre}</dt>
                  <dd className="text-sm break-words text-fg">
                    <Valor fila={{ ...f, numeros: undefined }} c={0} />
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        )}

        <p className="border-t border-line pt-3 text-xs text-mute">
          {sinDato.length > 0 &&
            `Pregunta al vendedor, nadie lo indicó: ${sinDato.map((f) => enMinuscula(f.nombre)).join(", ")}. `}
          Los datos los declara cada vendedor.
        </p>
      </div>
    </div>
  );
}

function Valor({ fila, c }: { fila: Fila; c: number }) {
  const valor = fila.valores[c];
  if (valor === null) return <span className="text-sm text-mute">Sin dato</span>;

  const enlace = fila.enlaces?.[c];
  const sello = fila.verificados?.[c] && <SelloVerificado />;
  if (enlace)
    return (
      <Link
        href={enlace}
        className={cn("inline-flex min-h-[44px] max-w-full scroll-mt-36 items-center rounded-lg text-sm text-fg underline underline-offset-4", FOCO)}
      >
        <span className="min-w-0 overflow-hidden text-ellipsis">
          {valor}
          {sello}
        </span>
      </Link>
    );
  if (!fila.numeros)
    return (
      <span className="text-sm break-words text-fg">
        {valor}
        {sello}
      </span>
    );

  const gana = fila.numeros.gana[c];
  const distancia = fila.numeros.distancia[c];
  return (
    <>
      <span className={cn("block text-base leading-tight font-bold tabular-nums min-[400px]:text-lg sm:text-2xl", gana ? "text-good" : "text-fg")}>
        {valor}
        {gana && (
          <>
            <Check size={16} strokeWidth={3} className="ml-1 inline align-baseline" aria-hidden="true" />
            <span className="sr-only"> (mejor)</span>
          </>
        )}
      </span>
      {distancia && <span className="comparar-distancia block text-xs text-mute tabular-nums">{distancia}</span>}
    </>
  );
}
