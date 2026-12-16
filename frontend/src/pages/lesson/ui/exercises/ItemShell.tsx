import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Check, X } from 'lucide-react'
import type { SavedResult } from '../../model/lesson-session.store'

interface ItemShellProps {
  number: number
  result: SavedResult | undefined
  correctText: string | undefined
  children: ReactNode
}

export function ItemShell({
  number,
  result,
  correctText,
  children,
}: ItemShellProps) {
  return (
    <li className="flex gap-4 py-5">
      <ItemNumber number={number} correct={result?.correct} />
      <div className="grid min-w-0 flex-1 gap-3">
        {children}
        {result && <ItemFeedback result={result} correctText={correctText} />}
      </div>
    </li>
  )
}

function ItemNumber({
  number,
  correct,
}: {
  number: number
  correct: boolean | undefined
}) {
  return (
    <span
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums',
        correct === undefined && 'bg-secondary text-secondary-foreground',
        correct === true && 'bg-success-soft text-success',
        correct === false && 'bg-destructive-soft text-destructive',
      )}
    >
      {correct === undefined && number}
      {correct === true && <Check className="size-4" aria-label="Правильно" />}
      {correct === false && <X className="size-4" aria-label="Неправильно" />}
    </span>
  )
}

export function ItemFeedback({
  result,
  correctText,
}: {
  result: SavedResult
  correctText: string | undefined
}) {
  if (!result.correct) {
    return (
      <div className="grid gap-1 rounded-lg bg-destructive-soft px-4 py-3">
        <p className="text-destructive">
          <span className="font-semibold">Правильна відповідь:</span>{' '}
          {correctText}
        </p>
        {result.explanation && <p>{result.explanation}</p>}
      </div>
    )
  }
  if (!result.explanation) return null
  return (
    <details className="group text-muted-foreground">
      <summary className="w-fit cursor-pointer rounded-sm text-sm font-semibold text-sage-strong">
        Чому так
      </summary>
      <p className="pt-1">{result.explanation}</p>
    </details>
  )
}
