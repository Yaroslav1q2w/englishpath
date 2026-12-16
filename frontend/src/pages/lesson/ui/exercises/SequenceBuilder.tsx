import { cn } from 'cn'
import { optionStyles } from './option-state'

interface SequenceBuilderProps {
  bank: readonly string[]
  chosen: readonly string[]
  // Words go in a line, lines of a dialogue go one under another.
  layout: 'words' | 'lines'
  label: string
  placeholder: string
  correct: boolean | undefined
  disabled: boolean
  onChange: (chosen: string[]) => void
}

const pieceStyle =
  'min-h-11 rounded-lg border px-4 py-2 text-left transition-colors duration-150'

export function SequenceBuilder({
  bank,
  chosen,
  layout,
  label,
  placeholder,
  correct,
  disabled,
  onChange,
}: SequenceBuilderProps) {
  const isLines = layout === 'lines'
  const listStyle = isLines ? 'grid gap-2' : 'flex flex-wrap gap-2'

  return (
    <div className="grid gap-4" lang="en">
      <ol
        aria-label={label}
        className={cn(
          'min-h-16 rounded-lg border border-dashed border-input p-2',
          listStyle,
          correct !== undefined && [
            'border-solid',
            optionStyles[correct ? 'correct' : 'wrong'],
          ],
        )}
      >
        {chosen.length === 0 && (
          <li className="self-center px-2 text-muted-foreground" lang="uk">
            {placeholder}
          </li>
        )}
        {chosen.map((piece, index) => (
          <li key={index} className="flex">
            <button
              type="button"
              disabled={disabled}
              aria-label={`Прибрати: ${piece}`}
              className={cn(
                pieceStyle,
                'flex w-full gap-3 border-border bg-card text-foreground',
              )}
              onClick={() => onChange(chosen.filter((_, i) => i !== index))}
            >
              {isLines && (
                <span className="font-semibold text-muted-foreground tabular-nums">
                  {index + 1}.
                </span>
              )}
              {piece}
            </button>
          </li>
        ))}
      </ol>
      {!disabled && correct === undefined && (
        <div role="group" aria-label="Що можна вибрати" className={listStyle}>
          {bank.map((piece, index) => {
            const isUsed = isPieceUsed(bank, index, chosen)
            return (
              // A used piece keeps its place, so the others don't jump.
              <button
                key={index}
                type="button"
                aria-disabled={isUsed}
                className={cn(
                  pieceStyle,
                  isUsed
                    ? 'cursor-default border-dashed text-transparent select-none'
                    : 'border-border bg-card hover:bg-accent',
                )}
                onClick={() => {
                  if (!isUsed) onChange([...chosen, piece])
                }}
              >
                {piece}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// The same word can appear twice: copies are used from first to last.
function isPieceUsed(
  bank: readonly string[],
  index: number,
  chosen: readonly string[],
): boolean {
  const piece = bank[index]
  const copiesBefore = bank.slice(0, index).filter((p) => p === piece).length
  const copiesUsed = chosen.filter((p) => p === piece).length
  return copiesBefore < copiesUsed
}
