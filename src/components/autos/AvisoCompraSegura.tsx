import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function AvisoCompraSegura({ className }: { className?: string }) {
  return (
    <p className={cn("flex gap-2 text-xs text-mute", className)}>
      <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
      <span>Revisa el carro y sus papeles en persona antes de pagar. No envíes anticipos.</span>
    </p>
  );
}
