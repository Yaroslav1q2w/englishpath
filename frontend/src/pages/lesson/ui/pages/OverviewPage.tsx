import type { PublicLesson } from '@englishpath/domain'
import { ArrowRight, Check, Lightbulb } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import type { OutlineSection } from '../../model/lesson-outline'
import { outlinePages } from '../../model/lesson-outline'
import { useSession } from '../../model/lesson-session.store'
import { lessonProgress, resumePage, testSets } from '../../model/page-status'
import { PAGE_TITLE_ID } from './PageHeader'

interface OverviewPageProps {
  lesson: PublicLesson
  outline: OutlineSection[]
}

export function OverviewPage({ lesson, outline }: OverviewPageProps) {
  const session = useSession(lesson.id)
  const { done } = lessonProgress(outline, lesson, session)
  const isStarted = done > 1
  const target = isStarted
    ? resumePage(outline, lesson, session)
    : outlinePages(outline)[1]
  const stats = [
    { value: lesson.newWords.length, label: 'нових слів' },
    {
      value: lesson.exercises.filter(({ section }) => section !== 'test')
        .length,
      label: 'вправ',
    },
    {
      value: testSets(lesson).reduce((sum, set) => sum + set.items.length, 0),
      label: 'завдань у тесті',
    },
    { value: '45–60', label: 'хвилин' },
  ]

  return (
    <div className="grid gap-10">
      <header className="grid gap-3">
        <p className="text-sm font-semibold text-sage-strong">
          {lesson.level} · Юніт {lesson.unit} · Урок {lesson.lesson}
        </p>
        <h1
          id={PAGE_TITLE_ID}
          tabIndex={-1}
          className="heading text-4xl outline-none sm:text-5xl"
        >
          {lesson.title}
        </h1>
        <p className="max-w-[65ch] text-lg">{lesson.intro}</p>
      </header>

      <section
        aria-labelledby="goals"
        className="grid gap-4 rounded-2xl bg-secondary p-6 sm:p-8"
      >
        <h2 id="goals" className="text-lg">
          Після уроку ти зможеш
        </h2>
        <ul className="grid gap-3">
          {lesson.goals.map((goal) => (
            <li key={goal} className="flex gap-3">
              <Check
                className="mt-0.5 size-5 shrink-0 text-sage-strong"
                aria-hidden
              />
              {goal}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contents" className="grid gap-4">
        <h2 id="contents" className="text-lg">
          Що в уроці
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="flex flex-col-reverse gap-1 rounded-xl border bg-card p-4"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <aside className="flex gap-4 rounded-xl border bg-card p-5">
        <Lightbulb className="size-6 shrink-0 text-sage-strong" aria-hidden />
        <div className="grid gap-1">
          <p className="font-semibold">Порада</p>
          <p>{lesson.studyTip}</p>
        </div>
      </aside>

      {target && (
        <Button asChild className="w-fit">
          <Link to={paths.lesson(lesson.id, target.id)}>
            {isStarted ? `Продовжити: ${target.title}` : 'Почати урок'}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      )}
    </div>
  )
}
