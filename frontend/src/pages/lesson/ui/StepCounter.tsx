import { Progress } from '@/shared/ui/progress'

interface StepCounterProps {
  label: string
  current: number
  total: number
}

export function StepCounter({ label, current, total }: StepCounterProps) {
  return (
    <div className="flex items-center gap-3">
      <Progress value={(current / total) * 100} aria-hidden />
      <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
        <span className="sr-only">{label} </span>
        {current} з {total}
      </p>
    </div>
  )
}
