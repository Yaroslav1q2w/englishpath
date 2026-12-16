export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'faded'

export const optionStyles: Record<OptionState, string> = {
  idle: 'border-border bg-card',
  selected: 'border-primary bg-accent ring-1 ring-primary ring-inset',
  correct: 'border-success bg-success-soft text-success',
  wrong: 'border-destructive bg-destructive-soft text-destructive',
  faded: 'border-border bg-card text-muted-foreground',
}

export function optionState(
  optionId: string,
  selectedId: string | undefined,
  correctId: string | undefined,
): OptionState {
  if (correctId === undefined) {
    return optionId === selectedId ? 'selected' : 'idle'
  }
  if (optionId === correctId) return 'correct'
  return optionId === selectedId ? 'wrong' : 'faded'
}
