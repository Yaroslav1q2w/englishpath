import type { LessonStatus, LessonSummary } from '@englishpath/domain'
import { cn } from 'cn'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { formatDuration } from '@/shared/lib/duration'
import { plural } from '@/shared/lib/plural'

interface AvailableLessonProps {
  lesson: LessonSummary
  topic?: string
  status: LessonStatus
  isNext: boolean
  bestPercent: number | undefined
}

export function AvailableLesson({
  lesson,
  topic,
  status,
  isNext,
  bestPercent,
}: AvailableLessonProps) {
  const isLocked = status === 'locked'
  const content = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="heading text-xl decoration-sage decoration-2 underline-offset-4 group-hover:underline">
          {lesson.title}
        </h3>
        {bestPercent !== undefined && (
          <p className="text-sm font-semibold text-sage-strong">
            {status === 'passed' ? 'Пройдено' : 'Результат'} · {bestPercent}%
          </p>
        )}
        {isNext && bestPercent === undefined && (
          <p className="rounded-sm bg-secondary px-2 py-0.5 text-sm font-semibold text-sage-strong">
            Наступний урок
          </p>
        )}
      </div>
      <p className={cn(isLocked && 'text-muted-foreground')}>{lesson.intro}</p>
      <p className="text-sm text-sage-strong">
        {isLocked
          ? 'Відкриється, коли пройдеш попередній урок'
          : [
              topic,
              plural(lesson.wordCount, 'слово', 'слова', 'слів'),
              plural(lesson.exerciseCount, 'вправа', 'вправи', 'вправ'),
              formatDuration(lesson.minutes),
            ]
              .filter(Boolean)
              .join(' · ')}
      </p>
    </>
  )
  const className = 'grid gap-2 rounded-md'

  if (isLocked) return <div className={className}>{content}</div>
  return (
    <Link to={paths.lesson(lesson.id)} className={cn(className, 'group')}>
      {content}
    </Link>
  )
}
