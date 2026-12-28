import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-[1360px] px-4 pb-24 sm:px-6 lg:px-8 lg:pb-12"
      aria-label="Cargando auto"
    >
      <div className="flex h-[52px] items-center lg:h-[68px]">
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <Skeleton className="aspect-[16/10]" />
          <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className={i === 4 ? "hidden aspect-[4/3] sm:block" : "aspect-[4/3]"} />
            ))}
          </div>
        </div>
        <Skeleton className="h-72 lg:col-span-4" />
      </div>
    </div>
  );
}
