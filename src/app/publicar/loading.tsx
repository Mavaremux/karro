import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-6" aria-label="Cargando formulario">
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}
