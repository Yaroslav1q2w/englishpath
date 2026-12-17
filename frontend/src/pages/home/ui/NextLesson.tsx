import type { ReactNode } from 'react'
import { type LessonSummary, nextLesson } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
import { formatDuration } from '@/shared/lib/duration'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

export function NextLesson() {
  const lessons = useQuery(lessonQueries.list())
  const bestPercents = useBestPercents()

  if (lessons.isPending) {
    return (
      <div role="status">
        <span className="sr-only">Завантаження уроку…</span>
        <Skeleton className="h-96 rounded-md" />
      </div>
    )
  }
  if (lessons.isError) {
    return (
      <Notice
        title="Не вдалося завантажити уроки"
        text="Перевір інтернет і спробуй ще раз."
        action={
          <Button onClick={() => void lessons.refetch()}>
            Спробувати ще раз
          </Button>
        }
      />
    )
  }

  const lesson = nextLesson(lessons.data, bestPercents)
  if (!lesson) {
    const isEmpty = lessons.data.length === 0
    return (
      <Notice
        title={isEmpty ? 'Уроків поки немає' : 'Усі відкриті уроки пройдено'}
        text={
          isEmpty
            ? 'Вони з’являться зовсім скоро. Програму курсу вже можна подивитися.'
            : 'Нові з’являться на карті курсу. А поки можна повторити пройдене.'
        }
        action={
          <Button asChild>
            <Link to={paths.course()}>До курсу</Link>
          </Button>
        }
      />
    )
  }
  return (
    <LessonPanel
      lesson={lesson}
      isFirst={Object.keys(bestPercents).length === 0}
    />
  )
}

interface LessonPanelProps {
  lesson: LessonSummary
  isFirst: boolean
}

function LessonPanel({ lesson, isFirst }: LessonPanelProps) {
  return (
    <Sheet labelledBy="next-lesson">
      <p className="flex flex-wrap justify-between gap-x-4 text-sm font-semibold text-sage-strong">
        <span>{isFirst ? 'Твій перший урок' : 'Твій наступний урок'}</span>
        <span>
          {lesson.level} · Юніт {lesson.unit}
        </span>
      </p>
      <p className="flex items-end gap-3 border-b-2 border-foreground pb-4">
        <span className="font-serif text-7xl leading-none font-semibold tabular-nums">
          {lesson.lesson}
        </span>
        <span className="pb-1.5 font-semibold">урок</span>
      </p>
      <div className="grid gap-3">
        <h2 id="next-lesson" className="heading text-3xl sm:text-4xl">
          {lesson.title}
        </h2>
        <p className="text-lg">{lesson.intro}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button asChild>
          <Link to={paths.lesson(lesson.id)}>
            {isFirst ? 'Почати урок' : 'Продовжити'}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <p className="text-sm text-sage-strong">
          {plural(lesson.wordCount, 'нове слово', 'нові слова', 'нових слів')}
          {' · '}
          {plural(lesson.exerciseCount, 'вправа', 'вправи', 'вправ')}
          {' · '}
          {formatDuration(lesson.minutes)}
        </p>
      </div>
    </Sheet>
  )
}

interface SheetProps {
  labelledBy?: string
  children: ReactNode
}

function Sheet({ labelledBy, children }: SheetProps) {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute inset-0 translate-x-2 translate-y-2 rotate-2 rounded-md border bg-card"
      />
      <section
        aria-labelledby={labelledBy}
        className="relative grid content-start justify-items-stretch gap-6 rounded-md border bg-card p-6 shadow-sm sm:p-10"
      >
        {children}
      </section>
    </div>
  )
}

interface NoticeProps {
  title: string
  text: string
  action: ReactNode
}

function Notice({ title, text, action }: NoticeProps) {
  return (
    <Sheet>
      <div className="grid gap-2">
        <h2 className="heading text-2xl">{title}</h2>
        <p>{text}</p>
      </div>
      <div>{action}</div>
    </Sheet>
  )
}
