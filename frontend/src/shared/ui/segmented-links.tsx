import type { ReactNode } from 'react'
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
}

export function SegmentedLinks({ label, segments }: SegmentedLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex gap-1 border-b sm:gap-4">
        {segments.map(({ to, label: name, isCurrent, content }) => (
          <li key={to}>
            <Link
              to={to}
              aria-label={name}
              aria-current={isCurrent ? 'page' : undefined}
              className="heading -mb-px flex min-h-12 items-center justify-center gap-2 rounded-t-md border-b-2 border-transparent px-3 text-xl text-sage-strong transition-colors duration-150 hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
            >
              {content}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
