// Login — placeholder F0
export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card-2">
        <span className="text-3xl">🔑</span>
      </div>
      <h1 className="text-2xl font-bold text-fg">Iniciar sesión</h1>
      <p className="text-sm text-mute">
        Autenticación con magic link o Google.
        <br />
        Próximamente en la Fase 1.
      </p>
    </div>
  );
}
