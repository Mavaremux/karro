import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-4" aria-label="Cargando tu perfil">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-96" />
      <Skeleton className="h-24" />
    </div>
  );
}
