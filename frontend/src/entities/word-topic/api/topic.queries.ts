import { PublicTopic, TopicSummary } from '@englishpath/domain'
import { queryOptions } from '@tanstack/react-query'
import { request } from '@/shared/api'

export const topicQueries = {
  all: () => ['topics'] as const,
  list: () =>
    queryOptions({
      queryKey: [...topicQueries.all(), 'list'] as const,
      queryFn: ({ signal }) =>
        request('/topics', TopicSummary.array(), { signal }),
    }),
  detail: (topicId: string) =>
    queryOptions({
      queryKey: [...topicQueries.all(), 'detail', topicId] as const,
      queryFn: ({ signal }) =>
        request(`/topics/${encodeURIComponent(topicId)}`, PublicTopic, {
          signal,
        }),
      // Words change only with a new release, not while the user learns them.
      staleTime: Infinity,
    }),
}
