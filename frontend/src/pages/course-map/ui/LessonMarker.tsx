import type { LessonStatus } from '@englishpath/domain'
import { cn } from 'cn'
import { Check, Lock } from 'lucide-react'

export type LessonMarkerState = LessonStatus | 'next' | 'planned'

const MARKER_STYLE: Record<LessonMarkerState, string> = {
  passed: 'bg-sage text-foreground',
  next: 'bg-primary text-primary-foreground',
  open: 'border-2 border-primary',
  locked: 'text-muted-foreground',
  planned: 'text-muted-foreground',
}

interface LessonMarkerProps {
  state: LessonMarkerState
  number: number
}

export function LessonMarker({ state, number }: LessonMarkerProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'mt-0.5 grid size-9 place-items-center rounded-full font-serif text-lg font-semibold tabular-nums',
        MARKER_STYLE[state],
      )}
    >
      {state === 'passed' && <Check className="size-5" />}
      {state === 'locked' && <Lock className="size-4" />}
      {state !== 'passed' && state !== 'locked' && number}
    </span>
  )
}
