import type { LessonStatus } from '@englishpath/domain'
import { cn } from 'cn'
import { Check, Lock } from 'lucide-react'

export type PathNodeState = LessonStatus | 'next' | 'planned'

const NODE_STYLE: Record<PathNodeState, string> = {
  passed: 'border-sage bg-sage text-foreground',
  next: 'border-primary bg-primary text-primary-foreground ring-4 ring-secondary',
  open: 'border-primary bg-card',
  locked: 'border-border bg-muted text-muted-foreground',
  planned: 'border-dashed border-sage bg-background text-muted-foreground',
}

interface PathNodeProps {
  state: PathNodeState
  number: number
  side: 'left' | 'right'
  isLast: boolean
}

export function PathNode({ state, number, side, isLast }: PathNodeProps) {
  return (
    <div className="[--shift:1.25rem] sm:[--shift:2.5rem]" aria-hidden>
      {!isLast && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={cn(
            'absolute top-8 left-5 h-full w-(--shift) overflow-visible',
            side === 'right' && '-scale-x-100',
          )}
        >
          <path
            d="M0 0C0 55 100 45 100 100"
            fill="none"
            strokeWidth="2"
            strokeDasharray={state === 'passed' ? undefined : '5 6'}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-sage"
          />
        </svg>
      )}
      <span
        className={cn(
          'heading relative mt-3 grid size-10 place-items-center rounded-full border-2',
          NODE_STYLE[state],
          side === 'right' && 'ml-(--shift)',
        )}
      >
        {state === 'passed' && <Check className="size-5" />}
        {state === 'locked' && <Lock className="size-4" />}
        {state !== 'passed' && state !== 'locked' && number}
      </span>
    </div>
  )
}
