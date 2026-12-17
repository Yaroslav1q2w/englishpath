import { COURSE_LEVELS } from '@/entities/course'
import { Container } from '@/shared/ui/container'
import { Skeleton } from '@/shared/ui/skeleton'
import { topicsOfLevel } from '../model/level-topics'
import { LevelCard } from './LevelCard'
import { TopicsLoader } from './TopicsLoader'

export function VocabularyPage() {
  return (
    <Container className="grid gap-10 py-10 sm:py-16 lg:gap-14">
      <title>Словник · EnglishPath</title>
      <header className="grid gap-3">
        <h1 className="heading text-4xl sm:text-6xl">Словник</h1>
        <p className="max-w-[52ch] text-lg">
          Обери свій рівень, а в ньому — тему. Слухай вимову і вчи картками, по
          десять слів за раз.
        </p>
      </header>
      <TopicsLoader skeleton={<LevelsSkeleton />}>
        {(topics) => (
          <ol className="grid divide-y border-y md:grid-cols-4 md:divide-x md:divide-y-0">
            {COURSE_LEVELS.map((course) => (
              <li
                key={course.level}
                className="py-6 md:px-6 md:first:pl-0 md:last:pr-0"
              >
                <LevelCard
                  course={course}
                  topics={topicsOfLevel(topics, course.level)}
                />
              </li>
            ))}
          </ol>
        )}
      </TopicsLoader>
    </Container>
  )
}

function LevelsSkeleton() {
  return (
    <div role="status" className="grid gap-4 md:grid-cols-4 md:gap-6">
      <span className="sr-only">Завантаження рівнів…</span>
      {COURSE_LEVELS.map(({ level }) => (
        <Skeleton key={level} className="h-48" />
      ))}
    </div>
  )
}
