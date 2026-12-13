import { useState } from 'react'
import type { Option } from '@englishpath/domain'
import { cn } from 'cn'
import { Check, type LucideIcon, X } from 'lucide-react'
import { shuffle } from '@/shared/lib/shuffle'
import { type OptionState, optionStyles } from './option-state'

interface ChoiceTaskProps {
  label: string
  options: Option[]
  lang: 'en' | 'uk'
  selectedId: string | undefined
  correctId: string | undefined
  disabled: boolean
  onSelect: (optionId: string) => void
}

const verdicts: Partial<
  Record<OptionState, { Icon: LucideIcon; label: string }>
> = {
  correct: { Icon: Check, label: 'правильно' },
  wrong: { Icon: X, label: 'неправильно' },
}

export function ChoiceTask({
  label,
  options,
  lang,
  selectedId,
  correctId,
  disabled,
  onSelect,
}: ChoiceTaskProps) {
  // Shuffled once: the order must not change while the task is on the screen.
  const [shuffled] = useState(() => shuffle(options))

  function stateOf(optionId: string): OptionState {
    if (correctId === undefined) {
      return optionId === selectedId ? 'selected' : 'idle'
    }
    if (optionId === correctId) return 'correct'
    return optionId === selectedId ? 'wrong' : 'idle'
  }

  return (
    <fieldset disabled={disabled} className="grid gap-2">
      <legend className="sr-only">{label}</legend>
      {shuffled.map((option) => {
        const state = stateOf(option.id)
        const verdict = verdicts[state]
        return (
          <label
            key={option.id}
            className={cn(
              'flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-2.5 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
              optionStyles[state],
              !disabled && 'cursor-pointer hover:bg-accent',
            )}
          >
            <input
              type="radio"
              name="option"
              className="sr-only"
              checked={option.id === selectedId}
              onChange={() => onSelect(option.id)}
            />
            <span>
              <span lang={lang}>{option.text}</span>
              {verdict && <span className="sr-only">, {verdict.label}</span>}
            </span>
            {verdict && (
              <verdict.Icon className="size-5 shrink-0" aria-hidden />
            )}
          </label>
        )
      })}
    </fieldset>
  )
}
