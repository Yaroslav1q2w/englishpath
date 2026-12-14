import { type SubmitEvent, useEffect, useRef, useState } from 'react'
import type { PublicTask, Word } from '@englishpath/domain'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useCheckAnswer } from '../../api/use-check-answer'
import { emptyAnswer, isAnswerComplete } from '../../model/draft-answer'
import type { TaskResult } from '../../model/lesson-session.store'
import { TaskBody } from './TaskBody'
import { TaskFeedback } from './TaskFeedback'
import { TaskPrompt } from './TaskPrompt'

interface TaskCardProps {
  lessonId: string
  task: PublicTask
  words: Map<string, Word>
  result: TaskResult | undefined
  nextLabel: string
  takesFocus: boolean
  onChecked: (result: TaskResult) => void
  onNext: () => void
}

// Render with key={task.taskId}: the draft belongs to one task.
export function TaskCard({
  lessonId,
  task,
  words,
  result,
  nextLabel,
  takesFocus,
  onChecked,
  onNext,
}: TaskCardProps) {
  const [draft, setDraft] = useState(() => emptyAnswer(task))
  const check = useCheckAnswer(lessonId, task.taskId)
  const formRef = useRef<HTMLFormElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const isComplete = isAnswerComplete(task, draft)
  const isChecked = result !== undefined
  // These answers are given with buttons, where Enter doesn't submit the form.
  const isAnsweredWithButtons =
    task.type === 'match_pairs' || task.type === 'build_sentence'

  useEffect(() => {
    // A text field takes focus by itself.
    if (takesFocus && task.type !== 'fill_gap') formRef.current?.focus()
  }, [takesFocus, task.type])

  // Looking through answered tasks must not scroll the page down to the button.
  const wasCheckedBefore = useRef(isChecked)
  useEffect(() => {
    if (wasCheckedBefore.current) return
    if (isChecked || (isAnsweredWithButtons && isComplete)) {
      buttonRef.current?.focus()
    }
  }, [isChecked, isAnsweredWithButtons, isComplete])

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (isChecked) {
      onNext()
      return
    }
    if (!isComplete || check.isPending) return
    check.mutate(draft, {
      onSuccess: (checked) => onChecked({ answer: draft, ...checked }),
    })
  }

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className="flex flex-1 flex-col gap-6 outline-none"
      onSubmit={handleSubmit}
    >
      <TaskPrompt task={task} words={words} />
      <TaskBody
        task={task}
        words={words}
        answer={result?.answer ?? draft}
        result={result}
        disabled={isChecked || check.isPending}
        onChange={setDraft}
      />
      <div className="mt-auto grid gap-3 pt-2">
        <TaskFeedback
          task={task}
          words={words}
          result={result}
          isError={check.isError}
        />
        <Button
          ref={buttonRef}
          type="submit"
          className="w-full"
          disabled={!isChecked && !isComplete}
          aria-busy={check.isPending}
        >
          {check.isPending && (
            <LoaderCircle className="animate-spin" aria-hidden />
          )}
          {isChecked
            ? nextLabel
            : check.isError
              ? 'Спробувати ще раз'
              : 'Перевірити'}
        </Button>
      </div>
    </form>
  )
}
