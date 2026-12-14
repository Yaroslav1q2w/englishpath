import { Link } from 'react-router'
import { paths } from '@/shared/config'

export function Logo() {
  return (
    <Link
      to={paths.home}
      className="-ml-1 inline-flex min-h-11 items-center gap-2.5 rounded-lg px-1"
    >
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" className="fill-sage-strong" />
        <path
          d="M9 23.5c8 0 14-1.5 14-5.5s-14-1.5-14-5.5 5-4 10-4"
          fill="none"
          strokeWidth="2.75"
          strokeLinecap="round"
          className="stroke-secondary"
        />
        <circle cx="23" cy="8.5" r="2.75" className="fill-card" />
      </svg>
      <span className="heading text-lg">EnglishPath</span>
    </Link>
  )
}
