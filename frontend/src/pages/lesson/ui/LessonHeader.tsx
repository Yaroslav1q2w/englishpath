import type { PublicLesson } from '@englishpath/domain'
import { cn } from 'cn'
import { X } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import type { LessonSession } from '../model/lesson-session.store'
import {
  LESSON_STEPS,
  type StepId,
  isStepDone,
  isStepOpen,
} from '../model/lesson-steps'

interface LessonHeaderProps {
  lesson: PublicLesson
  session: LessonSession
  currentStep: StepId
}

export function LessonHeader({
  lesson,
  session,
  currentStep,
}: LessonHeaderProps) {
  const currentIndex = LESSON_STEPS.findIndex(({ id }) => id === currentStep)

  return (
    <header className="grid grid-cols-[auto_1fr] items-center gap-x-2 py-3">
      <Link
        to={paths.course(lesson.level)}
        aria-label="Вийти з уроку"
        className="-ml-3 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-accent"
      >
        <X className="size-5" aria-hidden />
      </Link>
      <nav aria-label="Кроки уроку">
        <ol className="flex gap-1.5">
          {LESSON_STEPS.map((step) => {
            const isCurrent = step.id === currentStep
            const isOpen = isStepOpen(step.id, lesson, session)
            const isDone = isStepDone(step.id, lesson, session)
            const content = (
              <>
                <span
                  className={cn(
                    'h-1.5 w-full rounded-full',
                    isCurrent ? 'bg-primary' : isDone ? 'bg-sage' : 'bg-border',
                  )}
                />
                <span
                  className={cn(
                    'text-sm max-sm:sr-only',
                    isCurrent ? 'font-semibold' : 'text-muted-foreground',
                  )}
                >
                  {step.title}
                </span>
              </>
            )
            const className =
              'flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-sm'
            return (
              <li key={step.id} className="flex-1">
                {isOpen ? (
                  <Link
                    to={paths.lesson(lesson.id, step.id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={className}
                  >
                    {content}
                  </Link>
                ) : (
                  <span className={className}>
                    {content}
                    <span className="sr-only">(ще закрито)</span>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <p
        className="col-start-2 text-sm text-muted-foreground sm:hidden"
        aria-hidden
      >
        Крок {currentIndex + 1} з {LESSON_STEPS.length} ·{' '}
        {LESSON_STEPS[currentIndex].title}
      </p>
    </header>
  )
}
