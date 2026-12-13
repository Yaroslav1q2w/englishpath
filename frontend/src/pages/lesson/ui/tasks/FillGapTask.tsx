import { GAP } from '@englishpath/domain'
import { cn } from 'cn'
import { Input } from '@/shared/ui/input'
import { optionStyles } from './option-state'

interface FillGapTaskProps {
  sentence: string
  hint: string | null | undefined
  text: string
  correct: boolean | undefined
  disabled: boolean
  onChange: (text: string) => void
}

export function FillGapTask({
  sentence,
  hint,
  text,
  correct,
  disabled,
  onChange,
}: FillGapTaskProps) {
  const [before, after] = sentence.split(GAP)

  return (
    <div className="grid gap-3">
      <p className="text-lg leading-[3.25rem]" lang="en">
        {before}
        <Input
          className={cn(
            'mx-1 inline-block w-44 text-lg',
            correct !== undefined &&
              optionStyles[correct ? 'correct' : 'wrong'],
          )}
          aria-label="Пропущене слово"
          autoFocus
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={100}
          readOnly={disabled}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
        {after}
      </p>
      {hint && (
        <p className="text-sm text-muted-foreground">
          Підказка: <span className="font-semibold">{hint}</span>
        </p>
      )}
    </div>
  )
}
