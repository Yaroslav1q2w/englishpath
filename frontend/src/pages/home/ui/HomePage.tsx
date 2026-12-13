import type { LessonSummary } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { lessonQueries } from '@/entities/lesson'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { LessonCard } from './LessonCard'

export function HomePage() {
  return (
    <div className="mx-auto min-h-dvh max-w-160 px-4 pb-12 sm:px-6">
      <title>EnglishPath — англійська українською</title>
      <header className="py-6 text-lg font-semibold">EnglishPath</header>
      <main className="grid gap-8 pt-4">
        <div className="grid gap-2">
          <h1 className="text-4xl">Твої уроки</h1>
          <p className="text-lg text-muted-foreground">
            Один урок — одна тема: слова, граматика, текст і практика.
          </p>
        </div>
        <LessonList />
      </main>
    </div>
  )
}

function LessonList() {
  const lessons = useQuery(lessonQueries.list())

  if (lessons.isPending) {
    return (
      <div role="status" className="grid gap-3">
        <span className="sr-only">Завантаження уроків…</span>
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    )
  }
  if (lessons.isError) {
    return (
      <div className="grid justify-items-start gap-4">
        <p>Не вдалося завантажити уроки. Перевір інтернет і спробуй ще раз.</p>
        <Button onClick={() => void lessons.refetch()}>
          Спробувати ще раз
        </Button>
      </div>
    )
  }
  if (lessons.data.length === 0) {
    return <p>Уроків поки немає. Вони з’являться зовсім скоро.</p>
  }
  return groupByUnit(lessons.data).map(({ key, title, items }) => (
    <section key={key} className="grid gap-3">
      <h2 className="text-sm text-muted-foreground">{title}</h2>
      <ul className="grid gap-3">
        {items.map((lesson) => (
          <li key={lesson.id}>
            <LessonCard lesson={lesson} />
          </li>
        ))}
      </ul>
    </section>
  ))
}

interface UnitGroup {
  key: string
  title: string
  items: LessonSummary[]
}

function groupByUnit(lessons: LessonSummary[]): UnitGroup[] {
  const groups = new Map<string, UnitGroup>()
  for (const lesson of lessons) {
    const key = `${lesson.level}-${lesson.unit}`
    const group = groups.get(key) ?? {
      key,
      title: `${lesson.level} · Юніт ${lesson.unit}`,
      items: [],
    }
    group.items.push(lesson)
    groups.set(key, group)
  }
  return [...groups.values()]
}
