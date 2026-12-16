import { Skeleton } from '@/shared/ui/skeleton'

export function LessonSkeleton() {
  return (
    <div role="status" className="min-h-dvh">
      <span className="sr-only">Завантаження уроку…</span>
      <div className="flex h-16 items-center gap-4 border-b px-4 sm:px-6">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-8 flex-1 sm:max-w-80" />
      </div>
      <div className="flex">
        <div className="hidden w-75 shrink-0 gap-3 border-r p-6 lg:grid lg:content-start">
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-8" />
          ))}
        </div>
        <div className="mx-auto grid w-full max-w-192 content-start gap-6 px-4 pt-12 sm:px-8">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24" />
          <Skeleton className="h-64" />
        </div>
      </div>
    </div>
  )
}
