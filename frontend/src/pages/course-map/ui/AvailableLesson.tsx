import type { LessonStatus, LessonSummary } from '@englishpath/domain'
import { cn } from 'cn'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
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
        <h3 className="heading text-xl">{lesson.title}</h3>
        {bestPercent !== undefined && (
          <p className="text-sm font-semibold text-sage-strong">
            {status === 'passed' ? 'Пройдено' : 'Результат'} · {bestPercent}%
          </p>
        )}
      </div>
      <p className="text-muted-foreground">{lesson.intro}</p>
      <p className="text-sm text-muted-foreground">
        {isLocked
          ? 'Відкриється, коли пройдеш попередній урок'
          : [
              topic,
              plural(lesson.wordCount, 'слово', 'слова', 'слів'),
              plural(lesson.taskCount, 'завдання', 'завдання', 'завдань'),
            ]
              .filter(Boolean)
              .join(' · ')}
      </p>
    </>
  )
  const className = 'grid gap-2 rounded-lg border p-5'

  if (isLocked) return <div className={className}>{content}</div>
  return (
    <Link
      to={paths.lesson(lesson.id)}
      className={cn(
        className,
        'bg-card transition-colors duration-150 hover:border-sage',
        isNext && 'border-primary hover:border-primary',
      )}
    >
      {content}
    </Link>
  )
}
