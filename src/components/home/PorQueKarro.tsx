const PILARES = [
  { pill: "Gratis", texto: "Publica tu vehículo sin costo ni comisiones ocultas." },
  { pill: "Directo", texto: "Habla por WhatsApp con el dueño o concesionario." },
  { pill: "Claro", texto: "Precio, kilometraje, ciudad, estado y fotos reales en cada ficha." },
  { pill: "Rápido", texto: "Sube tu anuncio desde el teléfono en 3 pasos." },
];

export function PorQueKarro() {
  return (
    <section className="mt-8 border-y border-white/10 bg-white/[0.03]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-fg">¿Por qué KARRO?</h2>
          <p className="mt-2 max-w-xl text-sm text-mute">
            El marketplace automotriz directo de Venezuela: sin rodeos, sin comisiones y trato real por
            WhatsApp.
          </p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILARES.map(({ pill, texto }) => (
            <li key={pill} className="flex flex-col items-start gap-2.5">
              <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-ink">{pill}</span>
              <span className="text-sm text-fg">{texto}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
