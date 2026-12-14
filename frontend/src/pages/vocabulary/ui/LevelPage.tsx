import type { Level } from '@englishpath/domain'
import { Link, useParams } from 'react-router'
import { LevelTabs, UnknownLevel, parseLevel } from '@/entities/course'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'
import { Skeleton } from '@/shared/ui/skeleton'
import { PLANNED_TOPICS } from '../config/planned-topics'
import { TOPIC_SECTIONS } from '../config/topic-sections'
import {
  type LevelTopic,
  levelProgress,
  topicsOfLevel,
} from '../model/level-topics'
import { LevelStats } from './LevelStats'
import { TopicsLoader } from './TopicsLoader'
import { TopicsSection } from './TopicsSection'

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

          const planned = PLANNED_TOPICS.filter(
            ({ id }) => !allTopics.some((topic) => topic.id === id),
          )
          return (
            <>
              <LevelHeader level={level} topics={topics} />
              {TOPIC_SECTIONS.map((section) => (
                <TopicsSection
                  key={section.id}
                  section={section}
                  level={level}
                  topics={topics.filter((item) => item.section === section.id)}
                  planned={planned.filter(
                    (item) => item.section === section.id,
                  )}
                />
              ))}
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
      <Skeleton className="h-28 max-w-md rounded-2xl" />
      <div className="grid gap-4 lg:ml-72">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    </div>
  )
}
