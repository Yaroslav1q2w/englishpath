import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Link } from 'react-router'

export interface Segment {
  to: string
  label: string
  isCurrent: boolean
  content: ReactNode
}

interface SegmentedLinksProps {
  label: string
  segments: Segment[]
  className?: string
  preventScrollReset?: boolean
}

export function SegmentedLinks({
  label,
  segments,
  className,
  preventScrollReset,
}: SegmentedLinksProps) {
  return (
    <nav aria-label={label}>
      <ul
        className={cn(
          'grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1',
          className,
        )}
      >
        {segments.map(({ to, label: name, isCurrent, content }) => (
          <li key={to}>
            <Link
              to={to}
              aria-label={name}
              aria-current={isCurrent ? 'page' : undefined}
              preventScrollReset={preventScrollReset}
              className="heading flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-lg text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground"
            >
              {content}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
