// Explorar — placeholder F0
export default function ExplorePage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card-2">
        <span className="text-3xl">🚗</span>
      </div>
      <h1 className="text-2xl font-bold text-fg">Explorar autos</h1>
      <p className="text-sm text-mute">
        Aquí aparecerán los autos disponibles en Venezuela.
        <br />
        Próximamente en la Fase 3.
      </p>
    </div>
  );
}
