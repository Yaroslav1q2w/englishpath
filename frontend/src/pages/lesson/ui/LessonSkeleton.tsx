import { Skeleton } from '@/shared/ui/skeleton'

export function LessonSkeleton() {
  return (
    <div
      role="status"
      className="mx-auto flex min-h-dvh max-w-160 flex-col gap-6 px-4 pt-6 pb-6 sm:px-6"
    >
      <span className="sr-only">Завантаження уроку…</span>
      <Skeleton className="h-1.5" />
      <Skeleton className="mt-6 h-10 w-3/4" />
      <Skeleton className="h-20" />
      <Skeleton className="h-28" />
      <Skeleton className="mt-auto h-12" />
    </div>
  )
}
