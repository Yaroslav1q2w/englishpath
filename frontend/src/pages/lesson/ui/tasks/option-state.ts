export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong'

export const optionStyles: Record<OptionState, string> = {
  idle: 'border-border bg-card',
  selected: 'border-primary bg-accent ring-1 ring-primary ring-inset',
  correct: 'border-success bg-success-soft text-success',
  wrong: 'border-destructive bg-destructive-soft text-destructive',
}
