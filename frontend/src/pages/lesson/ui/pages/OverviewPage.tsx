import type { PublicLesson } from '@englishpath/domain'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { formatDuration } from '@/shared/lib/duration'
import { plural } from '@/shared/lib/plural'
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
  const exerciseCount = lesson.exercises.filter(
    ({ section }) => section !== 'test',
  ).length
  const testItemCount = testSets(lesson).reduce(
    (sum, set) => sum + set.items.length,
    0,
  )
  const facts = [
    plural(lesson.newWords.length, 'нове слово', 'нові слова', 'нових слів'),
    plural(exerciseCount, 'вправа', 'вправи', 'вправ'),
    `тест на ${plural(testItemCount, 'завдання', 'завдання', 'завдань')}`,
    `близько ${formatDuration(lesson.minutes)}`,
  ]

  return (
    <div className="grid gap-10">
      <header className="grid gap-4">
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
        <p className="max-w-[60ch] text-lg">{lesson.intro}</p>
        <p className="text-sm">
          <span className="sr-only">В уроці: </span>
          {facts.join(' · ')}
        </p>
      </header>

      <section aria-labelledby="goals" className="grid gap-3">
        <h2 id="goals" className="heading text-2xl">
          Після уроку ти зможеш
        </h2>
        <ul className="grid border-t">
          {lesson.goals.map((goal) => (
            <li
              key={goal}
              className="grid grid-cols-[1.5rem_1fr] border-b py-3"
            >
              <span aria-hidden className="text-sage-strong">
                —
              </span>
              {goal}
            </li>
          ))}
        </ul>
      </section>

      <aside
        aria-label="Порада"
        className="grid max-w-[60ch] gap-1 border-l-2 border-sage pl-4"
      >
        <p className="text-sm font-semibold text-sage-strong">Порада</p>
        <p>{lesson.studyTip}</p>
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
