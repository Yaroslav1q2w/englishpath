import { Link } from 'react-router'
import type { CourseLevel } from '@/entities/course'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import {
  type LevelTopic,
  currentTopic,
  levelProgress,
} from '../model/level-topics'
import { LevelStats } from './LevelStats'

interface LevelCardProps {
  course: CourseLevel
  topics: LevelTopic[]
}

export function LevelCard({ course, topics }: LevelCardProps) {
  const known = useKnownWords()
  const progress = levelProgress(topics, known)
  const current = currentTopic(topics, known)

  if (topics.length === 0) {
    return (
      <div className="grid content-start gap-4 text-muted-foreground">
        <h2 className="[&_span]:text-sage">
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
      className="group relative grid content-start gap-4"
    >
      <h2 id={titleId}>
        <Link
          to={paths.words(course.level)}
          className="after:absolute after:-inset-2 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
        >
          <LevelName course={course} />
        </Link>
      </h2>
      <LevelStats progress={progress} />
      {current && <p>Зараз вчиш: {current.name}</p>}
    </article>
  )
}

function LevelName({ course }: { course: CourseLevel }) {
  return (
    <span className="grid gap-2">
      <span className="font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        {course.level}
      </span>{' '}
      <span className="heading text-xl decoration-sage decoration-2 underline-offset-4 group-hover:underline">
        {course.name}
      </span>
    </span>
  )
}
