import Link from "next/link";
import { cn, FOCO } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
      <h1 className="text-xl font-bold text-fg">Este vendedor no tiene autos activos</h1>
      <p className="text-sm text-mute">Puede que ya los haya vendido o que el enlace esté mal escrito.</p>
      <Link href="/" className={cn("flex min-h-[44px] items-center rounded-lg text-sm font-bold text-brand", FOCO)}>
        Ver otros autos
      </Link>
    </div>
  );
}
