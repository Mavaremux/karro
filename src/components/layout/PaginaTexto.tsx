interface Props {
  titulo: string;
  /** Fecha visible de la última revisión del texto. */
  actualizado: string;
  secciones: { titulo: string; parrafos: string[] }[];
}

/** Páginas de solo lectura: términos y privacidad. */
export function PaginaTexto({ titulo, actualizado, secciones }: Props) {
  return (
    <article className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="karro-focus-in text-3xl font-bold tracking-tight text-fg [--dur:300ms]">{titulo}</h1>
      <p className="mt-2 text-sm text-mute">Actualizado el {actualizado}</p>
      {secciones.map((s) => (
        <section key={s.titulo} className="mt-8">
          <h2 className="text-lg font-bold text-fg">{s.titulo}</h2>
          {s.parrafos.map((p) => (
            <p key={p} className="mt-2 leading-relaxed text-fg/85">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
