import { useId } from 'react'
import type { Lang, Option } from '@englishpath/domain'
import { cn } from 'cn'
import { Check, X } from 'lucide-react'
import { optionState, optionStyles } from './option-state'

interface ChoiceGroupProps {
  label: string
  options: readonly Option[]
  lang?: Lang
  selectedId: string | undefined
  // Set after the check: the options show what was right.
  correctId: string | undefined
  disabled: boolean
  onSelect: (optionId: string) => void
}

export function ChoiceGroup({
  label,
  options,
  lang,
  selectedId,
  correctId,
  disabled,
  onSelect,
}: ChoiceGroupProps) {
  const name = useId()

  return (
    <fieldset disabled={disabled} className="flex flex-wrap gap-2">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const state = optionState(option.id, selectedId, correctId)
        return (
          <label
            key={option.id}
            className={cn(
              'flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
              optionStyles[state],
              !disabled && 'cursor-pointer hover:bg-accent',
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option.id === selectedId}
              onChange={() => onSelect(option.id)}
            />
            <span lang={lang}>{option.text}</span>
            {state === 'correct' && (
              <Check className="size-4 shrink-0" aria-label="правильно" />
            )}
            {state === 'wrong' && (
              <X className="size-4 shrink-0" aria-label="неправильно" />
            )}
          </label>
        )
      })}
    </fieldset>
  )
}
