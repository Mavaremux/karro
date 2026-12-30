import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-4 lg:py-6" aria-label="Cargando comparador">
      <div className="flex min-h-[44px] items-center">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="aspect-[4/3] max-h-[180px] w-full" />
        <Skeleton className="aspect-[4/3] max-h-[180px] w-full" />
      </div>
    </div>
  );
}
