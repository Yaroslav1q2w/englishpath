import type { PublicLesson } from '@englishpath/domain'
import { useEffect, useRef } from 'react'
import { cn } from 'cn'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import type { OutlinePage, OutlineSection } from '../../model/lesson-outline'
import type { LessonSession } from '../../model/lesson-session.store'
import { pageStatus, testScore } from '../../model/page-status'
import { StatusIcon } from './StatusIcon'

interface LessonOutlineProps {
  lesson: PublicLesson
  outline: OutlineSection[]
  session: LessonSession
  currentId: string
  onNavigate?: () => void
}

export function LessonOutline({
  lesson,
  outline,
  session,
  currentId,
  onNavigate,
}: LessonOutlineProps) {
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [currentId])

  return (
    <nav ref={navRef} aria-label="План уроку" className="grid gap-1 py-4">
      {outline.map((section) => (
        <section
          key={section.id}
          aria-labelledby={`outline-${section.id}`}
          className="grid gap-0.5"
        >
          <h2
            id={`outline-${section.id}`}
            className="px-3 pt-4 pb-1 font-serif font-semibold"
          >
            {section.title}
            {section.isOptional && (
              <span className="font-sans text-sm font-normal text-sage-strong">
                {' '}
                · за бажанням
              </span>
            )}
          </h2>
          <ul className="grid gap-0.5">
            {section.pages.map((page) => {
              const isCurrent = page.id === currentId
              return (
                <li key={page.id}>
                  <Link
                    to={paths.lesson(lesson.id, page.id)}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={onNavigate}
                    className={cn(
                      'relative flex min-h-10 items-center gap-3 rounded-md px-3 py-2 transition-colors duration-150',
                      isCurrent
                        ? 'bg-muted font-semibold before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-foreground'
                        : 'hover:bg-muted/60',
                    )}
                  >
                    <StatusIcon status={pageStatus(page, lesson, session)} />
                    <span className="min-w-0 flex-1">{page.title}</span>
                    <PageMeta page={page} lesson={lesson} session={session} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </nav>
  )
}

function PageMeta({
  page,
  lesson,
  session,
}: {
  page: OutlinePage
  lesson: PublicLesson
  session: LessonSession
}) {
  if (page.kind === 'test') {
    const score = testScore(lesson, session)
    return (
      score && (
        <span className="text-sm text-sage-strong tabular-nums">
          {score.percent}%
        </span>
      )
    )
  }
  if (page.kind === 'exercise') {
    return (
      <span className="text-sm text-sage-strong tabular-nums">
        <span className="sr-only">пунктів: </span>
        {page.set.items.length}
      </span>
    )
  }
  return null
}
