import type { ReactNode } from 'react'
import { type LessonSummary, nextLesson } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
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
        <Skeleton className="h-80 rounded-2xl" />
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
    <section
      aria-labelledby="next-lesson"
      className="grid gap-8 rounded-2xl border bg-card p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4 text-sm font-medium text-sage-strong">
        <p>{isFirst ? 'Твій перший урок' : 'Твій наступний урок'}</p>
        <p>
          {lesson.level} · Юніт {lesson.unit}
        </p>
      </div>
      <div className="grid gap-3">
        <h2 id="next-lesson" className="heading text-3xl">
          {lesson.title}
        </h2>
        <p>{lesson.intro}</p>
      </div>
      <div className="grid gap-3">
        <Button asChild className="w-full">
          <Link to={paths.lesson(lesson.id)}>
            {isFirst ? 'Почати урок' : 'Продовжити'}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <p className="text-center text-sm text-sage-strong">
          {plural(lesson.wordCount, 'нове слово', 'нові слова', 'нових слів')}
          {' · '}
          {plural(lesson.taskCount, 'завдання', 'завдання', 'завдань')}
        </p>
      </div>
    </section>
  )
}

interface NoticeProps {
  title: string
  text: string
  action: ReactNode
}

function Notice({ title, text, action }: NoticeProps) {
  return (
    <section className="grid justify-items-start gap-6 rounded-2xl border bg-card p-6 sm:p-8">
      <div className="grid gap-2">
        <h2 className="heading text-2xl">{title}</h2>
        <p>{text}</p>
      </div>
      {action}
    </section>
  )
}
