import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-4" aria-label="Cargando auto">
      <Skeleton className="aspect-[4/3]" />
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-6 w-56" />
      <Skeleton className="h-52" />
    </div>
  );
}
