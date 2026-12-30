import { AutoGridSkeleton } from "@/components/autos/AutoGrid";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6" aria-label="Cargando vendedor">
      <Skeleton className="h-48" />
      <AutoGridSkeleton />
    </div>
  );
}
