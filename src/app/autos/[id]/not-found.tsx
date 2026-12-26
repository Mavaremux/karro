import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
      <h1 className="text-xl font-bold text-fg">Este auto ya no está disponible</h1>
      <p className="text-sm text-mute">Puede que se haya vendido o eliminado.</p>
      <Link href="/" className="flex min-h-[44px] items-center text-sm font-bold text-brand">
        Ver otros autos
      </Link>
    </div>
  );
}
