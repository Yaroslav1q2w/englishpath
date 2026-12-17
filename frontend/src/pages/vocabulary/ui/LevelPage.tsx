import type { Level } from '@englishpath/domain'
import { Link, useParams } from 'react-router'
import { LevelTabs, UnknownLevel, parseLevel } from '@/entities/course'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'
import { Skeleton } from '@/shared/ui/skeleton'
import {
  type LevelTopic,
  currentTopic,
  levelProgress,
  topicsOfLevel,
} from '../model/level-topics'
import { LevelStats } from './LevelStats'
import { TopicRow } from './TopicRow'
import { TopicsLoader } from './TopicsLoader'

export function LevelPage() {
  const level = parseLevel(useParams().level)

  if (!level) {
    return <UnknownLevel backTo={paths.words()} backLabel="До словника" />
  }
  return (
    <Container className="grid gap-10 py-8 sm:py-12 lg:gap-14">
      <title>{`Слова ${level} · EnglishPath`}</title>
      <LevelTabs label="Рівні словника" current={level} to={paths.words} />
      <TopicsLoader skeleton={<LevelSkeleton />}>
        {(allTopics) => {
          const topics = topicsOfLevel(allTopics, level)
          if (topics.length === 0) return <LevelNotReady level={level} />

          return (
            <>
              <LevelHeader level={level} topics={topics} />
              <TopicList level={level} topics={topics} />
            </>
          )
        }}
      </TopicsLoader>
    </Container>
  )
}

function LevelHeader({
  level,
  topics,
}: {
  level: Level
  topics: LevelTopic[]
}) {
  const progress = levelProgress(topics, useKnownWords())

  return (
    <header className="grid max-w-md gap-4">
      <h1 className="heading text-4xl sm:text-6xl">
        Слова <span className="text-sage-strong">{level}</span>
      </h1>
      <LevelStats progress={progress} />
    </header>
  )
}

function TopicList({ level, topics }: { level: Level; topics: LevelTopic[] }) {
  const current = currentTopic(topics, useKnownWords())

  return (
    <ol aria-label={`Теми ${level}`} className="border-t-2 border-foreground">
      {topics.map((topic, index) => (
        <li key={topic.id}>
          <TopicRow
            topic={topic}
            level={level}
            number={index + 1}
            isCurrent={topic.id === current?.id}
          />
        </li>
      ))}
    </ol>
  )
}

function LevelNotReady({ level }: { level: Level }) {
  return (
    <Message
      title={`Слова ${level} ще готуємо`}
      text="Теми будуть схожі, а слова — складніші."
      action={
        <Button asChild>
          <Link to={paths.words()}>Усі рівні</Link>
        </Button>
      }
    />
  )
}

function LevelSkeleton() {
  return (
    <div role="status" className="grid gap-10 lg:gap-14">
      <span className="sr-only">Завантаження тем…</span>
      <Skeleton className="h-28 max-w-md" />
      <div className="grid gap-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    </div>
  )
}
