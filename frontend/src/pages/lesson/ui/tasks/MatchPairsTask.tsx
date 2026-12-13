import { useState } from 'react'
import type { Word } from '@englishpath/domain'
import { cn } from 'cn'
import { shuffle } from '@/shared/lib/shuffle'
import { type OptionState, optionStyles } from './option-state'

type Pairs = Record<string, string>

interface MatchPairsTaskProps {
  words: Word[]
  // Word id -> id of the word whose translation is picked for it.
  pairs: Pairs
  isChecked: boolean
  disabled: boolean
  onChange: (pairs: Pairs) => void
}

const itemStyle =
  'flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150'

export function MatchPairsTask({
  words,
  pairs,
  isChecked,
  disabled,
  onChange,
}: MatchPairsTaskProps) {
  const [translations] = useState(() => shuffle(words))
  const [pickedId, setPickedId] = useState<string | null>(null)

  const activeId = disabled
    ? undefined
    : (pickedId ?? words.find((word) => !(word.id in pairs))?.id)
  const wordIdByTranslation = new Map(
    Object.entries(pairs).map(([wordId, pairId]) => [pairId, wordId]),
  )
  const numberOf = (wordId: string | undefined) =>
    wordId === undefined ? -1 : words.findIndex(({ id }) => id === wordId) + 1

  function pickTranslation(pairId: string) {
    if (activeId === undefined) return
    // The translation may belong to another word: it moves to this one.
    const others = Object.entries(pairs).filter(
      ([wordId, id]) => wordId !== activeId && id !== pairId,
    )
    onChange({ ...Object.fromEntries(others), [activeId]: pairId })
    setPickedId(null)
  }

  function stateOf(wordId: string | undefined, isActive: boolean): OptionState {
    if (isChecked && wordId !== undefined) {
      return pairs[wordId] === wordId ? 'correct' : 'wrong'
    }
    return isActive ? 'selected' : 'idle'
  }

  // Both lists share the rows of the grid, so a long translation doesn't shift one side.
  const listProps = {
    className: 'grid grid-rows-subgrid',
    style: { gridRow: `span ${words.length}` },
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
      <ul {...listProps} aria-label="Слова">
        {words.map((word) => {
          const pair = words.find(({ id }) => id === pairs[word.id])
          const isActive = word.id === activeId
          return (
            <li key={word.id} className="flex">
              <button
                type="button"
                disabled={disabled}
                aria-pressed={isActive}
                className={cn(
                  itemStyle,
                  optionStyles[stateOf(word.id, isActive)],
                )}
                onClick={() => setPickedId(word.id)}
              >
                <span lang="en">{word.word}</span>
                {pair && (
                  <>
                    <span className="sr-only">— {pair.translation}</span>
                    <PairNumber value={numberOf(word.id)} />
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      <ul {...listProps} aria-label="Переклади">
        {translations.map((word) => {
          const wordId = wordIdByTranslation.get(word.id)
          return (
            <li key={word.id} className="flex">
              <button
                type="button"
                disabled={disabled}
                className={cn(itemStyle, optionStyles[stateOf(wordId, false)])}
                onClick={() => pickTranslation(word.id)}
              >
                <span>{word.translation}</span>
                {wordId !== undefined && (
                  <PairNumber value={numberOf(wordId)} />
                )}
              </button>
            </li>
          )
        })}
      </ul>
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
