import { LessonSummary, PublicLesson } from '@englishpath/domain'
import { queryOptions } from '@tanstack/react-query'
import { request } from '@/shared/api'

export const lessonQueries = {
  all: () => ['lessons'] as const,
  list: () =>
    queryOptions({
      queryKey: [...lessonQueries.all(), 'list'] as const,
      queryFn: ({ signal }) =>
        request('/lessons', LessonSummary.array(), { signal }),
    }),
  detail: (lessonId: string) =>
    queryOptions({
      queryKey: [...lessonQueries.all(), 'detail', lessonId] as const,
      queryFn: ({ signal }) =>
        request(`/lessons/${encodeURIComponent(lessonId)}`, PublicLesson, {
          signal,
        }),
      // A lesson doesn't change while the user goes through it.
      staleTime: Infinity,
    }),
}
