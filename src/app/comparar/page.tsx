import type { Metadata } from "next";
import Link from "next/link";
import { GitCompareArrows } from "lucide-react";

export const metadata: Metadata = {
  title: "Comparar autos | KARRO",
};

export default function CompararPage() {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
      <GitCompareArrows size={36} className="text-mute" aria-hidden="true" />
      <h1 className="text-xl font-bold text-fg">El comparador aún no está disponible</h1>
      <p className="text-sm text-mute">Mientras tanto, revisa cada auto desde Explorar.</p>
      <Link href="/" className="flex min-h-[44px] items-center text-sm font-bold text-brand">
        Ir a Explorar
      </Link>
    </div>
  );
}
