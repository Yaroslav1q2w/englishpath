import { Skeleton } from '@/shared/ui/skeleton'

export function MapSkeleton() {
  return (
    <div role="status" className="grid gap-10">
      <span className="sr-only">Завантаження курсу…</span>
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid gap-4 lg:ml-72">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
        <Skeleton className="h-20" />
      </div>
    </div>
  )
}
