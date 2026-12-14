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
        <p className="max-w-[52ch] text-lg text-muted-foreground">
          Обери свій рівень, а в ньому — тему. Слухай вимову і вчи картками, по
          десять слів за раз.
        </p>
      </header>
      <TopicsLoader skeleton={<LevelsSkeleton />}>
        {(topics) => (
          <ol className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {COURSE_LEVELS.map((course) => (
              <li key={course.level}>
                <LevelCard
                  course={course}
                  topics={topicsOfLevel(topics, course.level)}
                />
              </li>
            ))}
          </ol>
        )}
      </TopicsLoader>
      <p className="max-w-[65ch] text-sm text-muted-foreground">
        Рівні слів — за списком{' '}
        <a
          href="http://www.cefr-j.org/download.html"
          className="text-sage-strong underline underline-offset-4"
        >
          CEFR-J Wordlist 1.5
        </a>{' '}
        (Yukio Tono, Tokyo University of Foreign Studies).
      </p>
    </Container>
  )
}

function LevelsSkeleton() {
  return (
    <div
      role="status"
      className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
    >
      <span className="sr-only">Завантаження рівнів…</span>
      {COURSE_LEVELS.map(({ level }) => (
        <Skeleton key={level} className="h-40 rounded-2xl sm:h-56" />
      ))}
    </div>
  )
}
