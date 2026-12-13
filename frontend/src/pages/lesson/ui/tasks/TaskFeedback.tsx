import type { PublicTask, Word } from '@englishpath/domain'
import { cn } from 'cn'
import { answerText } from '../../model/answer-text'
import type { TaskResult } from '../../model/lesson-session.store'

interface TaskFeedbackProps {
  task: PublicTask
  words: Map<string, Word>
  result: TaskResult | undefined
  isError: boolean
}

// Always on the page, so screen readers announce what appears inside.
export function TaskFeedback({
  task,
  words,
  result,
  isError,
}: TaskFeedbackProps) {
  return (
    <div role="status">
      {isError && !result && (
        <p className="rounded-lg bg-muted px-4 py-3">
          Не вдалося перевірити відповідь. Перевір інтернет і спробуй ще раз.
        </p>
      )}
      {result && (
        <div
          className={cn(
            'rounded-lg px-4 py-3',
            result.correct
              ? 'bg-success-soft text-success'
              : 'bg-destructive-soft text-destructive',
          )}
        >
          <p className="font-semibold">
            {result.correct ? 'Правильно' : 'Неправильно'}
          </p>
          {!result.correct && (
            <p>
              Правильна відповідь:{' '}
              <span className="font-semibold">
                {answerText(task, result.correctAnswer, words)}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
