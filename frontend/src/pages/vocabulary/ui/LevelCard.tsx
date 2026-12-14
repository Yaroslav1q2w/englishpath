import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { CourseLevel } from '@/entities/course'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { type LevelTopic, countWords } from '../model/level-topics'

interface LevelCardProps {
  course: CourseLevel
  topics: LevelTopic[]
}

export function LevelCard({ course, topics }: LevelCardProps) {
  const title = (
    <h2 className="flex items-baseline gap-3 sm:grid sm:gap-2">
      <span className="heading text-4xl sm:text-6xl">{course.level}</span>{' '}
      <span className="heading text-xl">{course.name}</span>
    </h2>
  )

  if (topics.length === 0) {
    return (
      <div className="grid h-full content-between gap-4 rounded-2xl border-2 border-dashed p-6 text-muted-foreground sm:gap-8">
        {title}
        <p>Готуємо</p>
      </div>
    )
  }
  return (
    <Link
      to={paths.words(course.level)}
      className="group grid h-full content-between gap-4 rounded-2xl border-2 border-transparent bg-secondary p-6 sm:gap-8"
    >
      {title}
      <div className="flex items-end justify-between gap-4 text-sage-strong">
        <p className="grid">
          <span>{plural(topics.length, 'тема', 'теми', 'тем')}</span>{' '}
          <span>{plural(countWords(topics), 'слово', 'слова', 'слів')}</span>
        </p>
        <ArrowRight
          className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden
        />
      </div>
    </Link>
  )
}
