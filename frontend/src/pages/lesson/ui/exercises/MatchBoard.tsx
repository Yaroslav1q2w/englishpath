import { useState } from 'react'
import type { PublicSetOf } from '@englishpath/domain'
import { cn } from 'cn'
import type { Drafts } from '../../model/draft-answer'
import type { SetResults } from '../../model/lesson-session.store'
import { ItemFeedback } from './ItemShell'
import { type OptionState, optionStyles } from './option-state'

interface MatchBoardProps {
  set: PublicSetOf<'match'>
  drafts: Drafts
  results: SetResults | undefined
  disabled: boolean
  onChange: (changes: Drafts) => void
}

const pieceStyle =
  'flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150'

export function MatchBoard({
  set,
  drafts,
  results,
  disabled,
  onChange,
}: MatchBoardProps) {
  const [pickedId, setPickedId] = useState<string | null>(null)

  const rightOf = (itemId: string): string => {
    const answer = results?.[itemId]?.answer ?? drafts[itemId]
    return answer?.type === 'match' ? answer.right : ''
  }
  const isLocked = (itemId: string) => disabled || itemId in (results ?? {})
  const openItems = set.items.filter(({ id }) => !isLocked(id))
  const activeId =
    pickedId !== null && !isLocked(pickedId)
      ? pickedId
      : openItems.find(({ id }) => rightOf(id) === '')?.id
  const itemOfRight = new Map(
    set.items
      .filter(({ id }) => rightOf(id) !== '')
      .map(({ id }) => [rightOf(id), id]),
  )
  const numberOf = (itemId: string) =>
    set.items.findIndex(({ id }) => id === itemId) + 1

  function stateOf(itemId: string | undefined): OptionState {
    if (itemId === undefined) return 'idle'
    const result = results?.[itemId]
    if (result) return result.correct ? 'correct' : 'wrong'
    return itemId === activeId ? 'selected' : 'idle'
  }

  function pickRight(right: string) {
    if (activeId === undefined) return
    // The right side may belong to another item: it moves to the active one.
    const previousOwner = itemOfRight.get(right)
    const changes: Drafts = { [activeId]: { type: 'match', right } }
    if (previousOwner !== undefined && previousOwner !== activeId) {
      changes[previousOwner] = { type: 'match', right: '' }
    }
    onChange(changes)
    setPickedId(null)
  }

  // Both lists share the rows of the grid, so a long text doesn't shift one side.
  const listProps = {
    className: 'grid grid-rows-subgrid',
    style: { gridRow: `span ${set.items.length}` },
  }
  const mistakes = set.items.filter(
    ({ id }) => results?.[id]?.correct === false,
  )

  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4 sm:p-6">
      <p className="text-sm text-muted-foreground">
        Вибери пару праворуч для виділеного пункту. Щоб узяти інший пункт,
        натисни на нього.
      </p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-x-6">
        <ul {...listProps} aria-label="Пункти" lang="en">
          {set.items.map((item) => {
            const right = rightOf(item.id)
            return (
              <li key={item.id} className="flex">
                <button
                  type="button"
                  disabled={isLocked(item.id)}
                  aria-pressed={item.id === activeId}
                  className={cn(pieceStyle, optionStyles[stateOf(item.id)])}
                  onClick={() => setPickedId(item.id)}
                >
                  <span>{item.left}</span>
                  {right !== '' && (
                    <>
                      <span className="sr-only">— {right}</span>
                      <PairNumber value={numberOf(item.id)} />
                    </>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
        <ul {...listProps} aria-label="Пари">
          {set.rights.map((right) => {
            const owner = itemOfRight.get(right)
            const isTaken = owner !== undefined && isLocked(owner)
            return (
              <li key={right} className="flex">
                <button
                  type="button"
                  disabled={isTaken || activeId === undefined}
                  className={cn(pieceStyle, optionStyles[stateOf(owner)])}
                  onClick={() => pickRight(right)}
                >
                  <span>{right}</span>
                  {owner !== undefined && (
                    <PairNumber value={numberOf(owner)} />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {mistakes.length > 0 && (
        <ul className="grid gap-2">
          {mistakes.map((item) => {
            const result = results?.[item.id]
            if (!result) return null
            const correct =
              result.correctAnswer.type === 'match'
                ? result.correctAnswer.right
                : ''
            return (
              <li key={item.id}>
                <ItemFeedback
                  result={result}
                  correctText={`${item.left} — ${correct}`}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function PairNumber({ value }: { value: number }) {
  return (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
    >
      {value}
    </span>
  )
}
