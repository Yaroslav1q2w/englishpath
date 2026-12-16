import { Check } from 'lucide-react'
import type { PageStatus } from '../../model/page-status'

const labels: Record<PageStatus, string> = {
  new: 'не почато',
  done: 'зроблено',
  mistakes: 'є помилки',
}

export function StatusIcon({ status }: { status: PageStatus }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center">
      {status === 'new' && (
        <span className="size-4 rounded-full border-2 border-input" />
      )}
      {status === 'done' && (
        <span className="grid size-5 place-items-center rounded-full bg-sage text-primary-foreground">
          <Check className="size-3.5" strokeWidth={3} aria-hidden />
        </span>
      )}
      {status === 'mistakes' && (
        <span className="grid size-5 place-items-center rounded-full border-2 border-destructive">
          <span className="size-2 rounded-full bg-destructive" />
        </span>
      )}
      <span className="sr-only">{labels[status]}</span>
    </span>
  )
}
