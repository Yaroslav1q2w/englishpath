import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Check, X } from 'lucide-react'
import type { SavedResult } from '../../model/lesson-session.store'

interface ItemShellProps {
  number: number
  result: SavedResult | undefined
  correctText: string | undefined
  // An answer about yourself is not right or wrong: it gets a sample to compare.
  hasSample?: boolean
  children: ReactNode
}

export function ItemShell({
  number,
  result,
  correctText,
  hasSample = false,
  children,
}: ItemShellProps) {
  return (
    <li className="flex gap-4 py-5">
      {hasSample ? (
        <SampleNumber number={number} isDone={result !== undefined} />
      ) : (
        <ItemNumber number={number} correct={result?.correct} />
      )}
      <div className="grid min-w-0 flex-1 gap-3">
        {children}
        {result &&
          (hasSample ? (
            <SampleNote sample={correctText} explanation={result.explanation} />
          ) : (
            <ItemFeedback result={result} correctText={correctText} />
          ))}
      </div>
    </li>
  )
}

const NUMBER_STYLE =
  'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums'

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
        NUMBER_STYLE,
        correct === undefined && 'font-serif text-lg text-sage-strong',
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

function SampleNumber({ number, isDone }: { number: number; isDone: boolean }) {
  return (
    <span
      className={cn(
        NUMBER_STYLE,
        isDone
          ? 'bg-secondary text-sage-strong'
          : 'font-serif text-lg text-sage-strong',
      )}
    >
      {isDone ? <Check className="size-4" aria-label="Готово" /> : number}
    </span>
  )
}

function SampleNote({
  sample,
  explanation,
}: {
  sample: string | undefined
  explanation: string | null
}) {
  return (
    <div className="grid gap-1 border-l-2 border-sage py-1 pl-4">
      <p>
        <span className="font-semibold">Зразок:</span>{' '}
        <span lang="en" className="font-serif text-lg">
          {sample}
        </span>
      </p>
      {explanation && <p>{explanation}</p>}
    </div>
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
      <div className="grid gap-1 border-l-2 border-destructive py-1 pl-4">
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
    <details className="group">
      <summary className="w-fit cursor-pointer rounded-sm text-sm font-semibold text-sage-strong">
        Чому так
      </summary>
      <p className="pt-1">{result.explanation}</p>
    </details>
  )
}
