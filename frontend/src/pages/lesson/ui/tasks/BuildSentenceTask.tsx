import { cn } from 'cn'
import { optionStyles } from './option-state'

interface BuildSentenceTaskProps {
  bank: string[]
  words: string[]
  correct: boolean | undefined
  disabled: boolean
  onChange: (words: string[]) => void
}

const wordStyle =
  'min-h-12 rounded-lg border px-4 py-2.5 transition-colors duration-150'

export function BuildSentenceTask({
  bank,
  words,
  correct,
  disabled,
  onChange,
}: BuildSentenceTaskProps) {
  return (
    <div className="grid gap-6" lang="en">
      <div
        role="group"
        aria-label="Твоє речення"
        className={cn(
          'flex min-h-18 flex-wrap content-start gap-2 rounded-lg border border-dashed border-input p-2.5',
          correct !== undefined && [
            'border-solid',
            optionStyles[correct ? 'correct' : 'wrong'],
          ],
        )}
      >
        {words.length === 0 && (
          <span className="self-center px-2 text-muted-foreground" lang="uk">
            Натискай на слова по порядку
          </span>
        )}
        {words.map((word, index) => (
          <button
            key={index}
            type="button"
            disabled={disabled}
            className={cn(wordStyle, 'border-border bg-card text-foreground')}
            onClick={() => onChange(words.filter((_, i) => i !== index))}
          >
            {word}
          </button>
        ))}
      </div>
      {!disabled && (
        <div role="group" aria-label="Слова" className="flex flex-wrap gap-2">
          {bank.map((word, index) => {
            const isUsed = isWordUsed(bank, index, words)
            return (
              // A used word stays in its place, so the others don't jump.
              <button
                key={index}
                type="button"
                aria-disabled={isUsed}
                className={cn(
                  wordStyle,
                  isUsed
                    ? 'cursor-default border-dashed text-transparent select-none'
                    : 'border-border bg-card hover:bg-accent',
                )}
                onClick={() => {
                  if (!isUsed) onChange([...words, word])
                }}
              >
                {word}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// The same word can appear twice: copies are used from first to last.
function isWordUsed(bank: string[], index: number, words: string[]): boolean {
  const word = bank[index]
  const copiesBefore = bank.slice(0, index).filter((w) => w === word).length
  const copiesUsed = words.filter((w) => w === word).length
  return copiesBefore < copiesUsed
}
