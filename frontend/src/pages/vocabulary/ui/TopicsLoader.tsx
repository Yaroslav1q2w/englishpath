import type { ReactNode } from 'react'
import type { TopicSummary } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { topicQueries } from '@/entities/word-topic'
import { Button } from '@/shared/ui/button'
import { Message } from '@/shared/ui/message'

interface TopicsLoaderProps {
  skeleton: ReactNode
  children: (topics: TopicSummary[]) => ReactNode
}

export function TopicsLoader({ skeleton, children }: TopicsLoaderProps) {
  const topics = useQuery(topicQueries.list())

  if (topics.isPending) return skeleton
  if (topics.isError) {
    return (
      <Message
        title="Не вдалося завантажити теми"
        text="Перевір інтернет і спробуй ще раз."
        action={
          <Button onClick={() => void topics.refetch()}>
            Спробувати ще раз
          </Button>
        }
      />
    )
  }
  return children(topics.data)
}
