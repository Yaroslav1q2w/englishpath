import type { ReactNode } from 'react'
import type { PublicTopic } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { UnknownLevel, parseLevel } from '@/entities/course'
import { topicQueries } from '@/entities/word-topic'
import { ApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'
import { type LevelWords, groupByLevel } from '../model/topic-levels'

export interface TopicView {
  topic: PublicTopic
  levels: LevelWords[]
  current: LevelWords
}

interface TopicLoaderProps {
  skeleton: ReactNode
  children: (view: TopicView) => ReactNode
}

export function TopicLoader({ skeleton, children }: TopicLoaderProps) {
  const { level: levelParam, topicId = '' } = useParams()
  const level = parseLevel(levelParam)
  const topic = useQuery(topicQueries.detail(topicId))

  if (!level) {
    return <UnknownLevel backTo={paths.words()} backLabel="До словника" />
  }
  if (topic.isPending) return skeleton
  if (topic.isError) {
    const isUnknown =
      topic.error instanceof ApiError && topic.error.status === 404
    return (
      <Container className="py-24 sm:py-32">
        {isUnknown ? (
          <Message
            title="Такої теми немає"
            text="Можливо, вона ще готується. Усі готові теми — у словнику."
            action={
              <Button asChild>
                <Link to={paths.words()}>До словника</Link>
              </Button>
            }
          />
        ) : (
          <Message
            title="Не вдалося завантажити слова"
            text="Перевір інтернет і спробуй ще раз."
            action={
              <Button onClick={() => void topic.refetch()}>
                Спробувати ще раз
              </Button>
            }
          />
        )}
      </Container>
    )
  }

  const levels = groupByLevel(topic.data.words)
  const current = levels.find((item) => item.level === level)
  if (!current) {
    const [easiest] = levels
    return (
      <Container className="py-24 sm:py-32">
        <Message
          title={`У темі «${topic.data.name}» ще немає слів ${level}`}
          action={
            <Button asChild>
              <Link to={paths.topic(easiest.level, topicId)}>
                Перейти до {easiest.level}
              </Link>
            </Button>
          }
        />
      </Container>
    )
  }
  return children({ topic: topic.data, levels, current })
}
