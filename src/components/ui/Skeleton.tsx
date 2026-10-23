import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

/**
 * Skeleton oscuro para estados de carga acordes al diseño (sección 3: no spinners genéricos).
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-card-2 border border-line/40",
        className
      )}
    />
  );
}
