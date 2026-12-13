import { type LessonSummary, isPassed } from '@englishpath/domain'
import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { useBestPercent } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'

export function LessonCard({ lesson }: { lesson: LessonSummary }) {
  const bestPercent = useBestPercent(lesson.id)

  return (
    <Link
      to={paths.lesson(lesson.id)}
      className="grid gap-2 rounded-lg border bg-card p-5 transition-colors duration-150 hover:border-sage"
    >
      <h3 className="text-lg">
        {lesson.lesson}. {lesson.title}
      </h3>
      <span className="text-muted-foreground">{lesson.intro}</span>
      <span className="flex min-h-7 flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          {plural(lesson.wordCount, 'слово', 'слова', 'слів')}
          {' · '}
          {plural(lesson.taskCount, 'завдання', 'завдання', 'завдань')}
        </span>
        {bestPercent !== undefined && <Status percent={bestPercent} />}
      </span>
    </Link>
  )
}

function Status({ percent }: { percent: number }) {
  return isPassed(percent) ? (
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-sm font-semibold text-sage-strong">
      <Check className="size-4" aria-hidden />
      Пройдено · {percent}%
    </span>
  ) : (
    <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-sm">
      Результат {percent}%
    </span>
  )
}
