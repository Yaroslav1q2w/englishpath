import { type SubmitEvent, useMemo, useState } from 'react'
import {
  PASS_PERCENT,
  type PublicExerciseSet,
  type PublicLesson,
  type Score,
  calculateScore,
  nextLesson,
} from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { recordLessonResult, useBestPercents } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'
import { useCheckAnswers } from '../../api/use-check-answers'
import {
  type Drafts,
  initialDrafts,
  isAnswerComplete,
} from '../../model/draft-answer'
import { clearSets, useSession } from '../../model/lesson-session.store'
import { testScore, testSets } from '../../model/page-status'
import { ExerciseItems } from '../exercises/ExerciseItems'
import { ActionBar, PAGE_TITLE_ID, PageHeader } from './PageHeader'

interface TestPageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function TestPage({ lesson, eyebrow }: TestPageProps) {
  const session = useSession(lesson.id)
  const sets = useMemo(() => testSets(lesson), [lesson])
  const [drafts, setDrafts] = useState(() => emptyDrafts(sets))
  const check = useCheckAnswers(lesson.id)
  const score = testScore(lesson, session)

  const items = sets.flatMap((set) => set.items.map((item) => ({ set, item })))
  const answered = items.filter(({ set, item }) =>
    isAnswerComplete(set, item, drafts[set.id]?.[item.id]),
  ).length

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (score || answered < items.length || check.isPending) return
    const answers = items.map(({ set, item }) => ({
      setId: set.id,
      itemId: item.id,
      answer: drafts[set.id][item.id],
    }))
    check.mutate(answers, {
      onSuccess: ({ results }) => {
        const correct = results.filter((result) => result.correct).length
        recordLessonResult(
          lesson.id,
          calculateScore(correct, results.length).percent,
        )
        showTop()
      },
    })
  }

  function retake() {
    setDrafts(emptyDrafts(sets))
    clearSets(
      lesson.id,
      sets.map(({ id }) => id),
    )
    showTop()
  }

  return (
    <form className="grid gap-8" onSubmit={handleSubmit}>
      <PageHeader eyebrow={eyebrow} title="Перевір себе">
        {plural(items.length, 'завдання', 'завдання', 'завдань')} з усього
        уроку. Від {PASS_PERCENT}% урок пройдено, і відкривається наступний.
      </PageHeader>

      {score ? (
        <TestResult lesson={lesson} score={score} onRetake={retake} />
      ) : (
        <p className="max-w-[65ch] border-l-2 border-sage py-1 pl-4">
          Відповіді й пояснення побачиш після завершення тесту. Не поспішай:
          тест можна пройти ще раз, а зберігається найкращий результат.
        </p>
      )}

      {sets.map((set, index) => (
        <section
          key={set.id}
          aria-labelledby={`${set.id}-title`}
          className="grid gap-4"
        >
          <div className="grid gap-1">
            <h2 id={`${set.id}-title`} className="heading text-xl">
              {index + 1}. {set.title}
            </h2>
            <p>{set.instruction}</p>
          </div>
          <ExerciseItems
            set={set}
            drafts={drafts[set.id] ?? {}}
            results={session.results[set.id]}
            disabled={check.isPending}
            onChange={(changes) =>
              setDrafts({
                ...drafts,
                [set.id]: { ...drafts[set.id], ...changes },
              })
            }
          />
        </section>
      ))}

      {!score && (
        <ActionBar>
          <div role="status" className="grid">
            <p className="font-semibold tabular-nums">
              Відповіді: {answered} з {items.length}
            </p>
            {check.isError && (
              <p className="text-sm text-destructive">
                Не вдалося перевірити відповіді. Спробуй ще раз.
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={answered < items.length}
            aria-busy={check.isPending}
          >
            {check.isPending && (
              <LoaderCircle className="animate-spin" aria-hidden />
            )}
            Завершити тест
          </Button>
        </ActionBar>
      )}
    </form>
  )
}

interface TestResultProps {
  lesson: PublicLesson
  score: Score
  onRetake: () => void
}

function TestResult({ lesson, score, onRetake }: TestResultProps) {
  const { data: lessons = [] } = useQuery(lessonQueries.list())
  const next = nextLesson(lessons, useBestPercents())
  const hasNext = score.passed && next !== undefined && next.id !== lesson.id
  const courseLink = <Link to={paths.course(lesson.level)}>До карти курсу</Link>

  return (
    <section
      aria-labelledby="test-result"
      className="grid gap-5 border-y-2 border-foreground py-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="test-result" className="grid gap-1">
          <span className="font-serif text-6xl tabular-nums">
            {score.percent}%
          </span>{' '}
          <span className="heading text-2xl">
            {score.passed ? 'Урок пройдено' : 'Ще трохи'}
          </span>
        </h2>
        <p className="tabular-nums">
          Правильно {score.correct} з {score.total}
        </p>
      </div>
      <Progress value={score.percent} aria-hidden />
      <p>
        {score.passed
          ? 'Нижче — твої відповіді з поясненнями.'
          : `Щоб пройти урок, потрібно ${PASS_PERCENT}%. Подивися пояснення нижче, повтори розділи, де були помилки, і пройди тест ще раз.`}
      </p>
      <div className="flex flex-wrap gap-3">
        {hasNext ? (
          <Button asChild>
            <Link to={paths.lesson(next.id)}>Наступний урок: {next.title}</Link>
          </Button>
        ) : score.passed ? (
          <Button asChild>{courseLink}</Button>
        ) : (
          <Button type="button" onClick={onRetake}>
            Пройти тест ще раз
          </Button>
        )}
        {score.passed && (
          <Button type="button" variant="outline" onClick={onRetake}>
            Пройти тест ще раз
          </Button>
        )}
        {(hasNext || !score.passed) && (
          <Button asChild variant="ghost">
            {courseLink}
          </Button>
        )}
      </div>
    </section>
  )
}

function emptyDrafts(sets: PublicExerciseSet[]): Record<string, Drafts> {
  return Object.fromEntries(sets.map((set) => [set.id, initialDrafts(set)]))
}

function showTop() {
  window.scrollTo({ top: 0 })
  document.getElementById(PAGE_TITLE_ID)?.focus({ preventScroll: true })
}
