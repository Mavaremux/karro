import Image from "next/image";
import { cn } from "@/lib/utils";

/** Foto de perfil, o la inicial si no hay. El tamaño lo pone className. */
export function Avatar({
  foto,
  inicial,
  className,
}: {
  foto: string | null;
  inicial: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-card-2 font-bold text-fg uppercase",
        className
      )}
    >
      {foto ? <Image src={foto} alt="" fill unoptimized className="object-cover" /> : inicial}
    </span>
  );
}
