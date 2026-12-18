import { type SubmitEvent, useState } from 'react'
import type { PublicExerciseSet, PublicLesson } from '@englishpath/domain'
import { ArrowRight, BookOpen, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { useCheckAnswers } from '../../api/use-check-answers'
import {
  type Drafts,
  initialDrafts,
  isAnswerComplete,
} from '../../model/draft-answer'
import type { OutlinePage } from '../../model/lesson-outline'
import {
  clearItems,
  clearSets,
  useSession,
} from '../../model/lesson-session.store'
import { ExerciseItems } from '../exercises/ExerciseItems'
import { ListenFirst } from './ListenFirst'
import { ActionBar, PageHeader } from './PageHeader'

interface PracticeSetPageProps {
  lesson: PublicLesson
  set: PublicExerciseSet
  eyebrow: string
  next: OutlinePage | undefined
}

export function PracticeSetPage({
  lesson,
  set,
  eyebrow,
  next,
}: PracticeSetPageProps) {
  const results = useSession(lesson.id).results[set.id]
  const [drafts, setDrafts] = useState(() => initialDrafts(set))
  const check = useCheckAnswers(lesson.id)

  const pending = set.items.filter((item) => !results?.[item.id])
  const answered = pending.filter((item) =>
    isAnswerComplete(set, item, drafts[item.id]),
  ).length
  const isChecked = pending.length === 0
  const hasSamples = set.type === 'personal'
  const correct = Object.values(results ?? {}).filter((r) => r.correct).length
  const mistakeIds = set.items
    .filter((item) => results?.[item.id]?.correct === false)
    .map(({ id }) => id)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (isChecked || answered < pending.length || check.isPending) return
    check.mutate(
      pending.map((item) => ({
        setId: set.id,
        itemId: item.id,
        answer: drafts[item.id],
      })),
    )
  }

  // The wrong answer stays in the field: it's easier to fix than to start over.
  function fixMistakes() {
    const wrongAnswers: Drafts = {}
    for (const id of mistakeIds) {
      const result = results?.[id]
      if (result) wrongAnswers[id] = result.answer
    }
    setDrafts({ ...drafts, ...wrongAnswers })
    clearItems(lesson.id, set.id, mistakeIds)
  }

  function startOver() {
    setDrafts(initialDrafts(set))
    clearSets(lesson.id, [set.id])
  }

  return (
    <form className="grid gap-6" onSubmit={handleSubmit}>
      <PageHeader eyebrow={eyebrow} title={set.title}>
        {set.instruction}
      </PageHeader>
      {set.section === 'grammar' && (
        <Link
          to={paths.lesson(lesson.id, 'cheat-sheet')}
          className="flex w-fit items-center gap-2 font-semibold text-sage-strong underline-offset-4 hover:underline"
        >
          <BookOpen className="size-5" aria-hidden />
          Шпаргалка з граматики
        </Link>
      )}
      {set.section === 'listening' && lesson.dialogue && (
        <ListenFirst dialogue={lesson.dialogue} />
      )}
      <ExerciseItems
        set={set}
        drafts={drafts}
        results={results}
        disabled={check.isPending}
        onChange={(changes) => setDrafts({ ...drafts, ...changes })}
      />
      <ActionBar>
        <div role="status" className="grid">
          <p className="font-semibold tabular-nums">
            {isChecked
              ? hasSamples
                ? 'Порівняй свої відповіді зі зразками'
                : `Правильно ${correct} з ${set.items.length}`
              : `Відповіді: ${answered} з ${pending.length}`}
          </p>
          {check.isError && (
            <p className="text-sm text-destructive">
              Не вдалося перевірити відповіді. Спробуй ще раз.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!isChecked && (
            <Button
              type="submit"
              disabled={answered < pending.length}
              aria-busy={check.isPending}
            >
              {check.isPending && (
                <LoaderCircle className="animate-spin" aria-hidden />
              )}
              {hasSamples ? 'Показати зразки' : 'Перевірити'}
            </Button>
          )}
          {mistakeIds.length > 0 && (
            <Button type="button" variant="outline" onClick={fixMistakes}>
              Виправити помилки
            </Button>
          )}
          {isChecked && mistakeIds.length === 0 && (
            <Button type="button" variant="outline" onClick={startOver}>
              Пройти ще раз
            </Button>
          )}
          {isChecked && next && (
            <Button asChild>
              <Link to={paths.lesson(lesson.id, next.id)}>
                Далі
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
        </div>
      </ActionBar>
    </form>
  )
}
