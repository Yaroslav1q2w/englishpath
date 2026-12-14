import { nextTopic } from '@englishpath/domain'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { CourseLevel } from '@/entities/course'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { type LevelTopic, levelProgress } from '../model/level-topics'
import { LevelStats } from './LevelStats'

interface LevelCardProps {
  course: CourseLevel
  topics: LevelTopic[]
}

export function LevelCard({ course, topics }: LevelCardProps) {
  const known = useKnownWords()
  const progress = levelProgress(topics, known)
  const next = progress.knownWords > 0 ? nextTopic(topics, known) : undefined

  if (topics.length === 0) {
    return (
      <div className="grid h-full content-between gap-4 rounded-2xl border-2 border-dashed p-6 text-muted-foreground sm:gap-8">
        <h2>
          <LevelName course={course} />
        </h2>
        <p>Готуємо</p>
      </div>
    )
  }

  const titleId = `level-${course.level}`
  return (
    <article
      aria-labelledby={titleId}
      className="group relative flex h-full flex-col justify-between gap-6 rounded-2xl border-2 border-transparent bg-secondary p-6 sm:gap-8"
    >
      <h2 id={titleId}>
        <Link
          to={paths.words(course.level)}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
        >
          <LevelName course={course} />
        </Link>
      </h2>
      <div className="grid gap-5">
        <div className="flex items-end justify-between gap-4">
          <div className="flex-1">
            <LevelStats progress={progress} />
          </div>
          {!next && (
            <ArrowRight
              className="size-5 shrink-0 text-sage-strong transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden
            />
          )}
        </div>
        {next && (
          <div className="grid gap-3">
            <p>Далі: {next.name}</p>
            <Button asChild className="relative">
              <Link to={paths.topicCards(course.level, next.id)}>
                Продовжити<span className="sr-only">: {next.name}</span>
              </Link>
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

function LevelName({ course }: { course: CourseLevel }) {
  return (
    <span className="flex items-baseline gap-3 sm:grid sm:gap-2">
      <span className="heading text-4xl sm:text-6xl">{course.level}</span>{' '}
      <span className="heading text-xl">{course.name}</span>
    </span>
  )
}
