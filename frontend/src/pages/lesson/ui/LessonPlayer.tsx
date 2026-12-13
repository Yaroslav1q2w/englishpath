import { useEffect, useRef } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { Navigate, useNavigate } from 'react-router'
import { paths } from '@/shared/config'
import {
  type ViewedStep,
  markStepViewed,
  restartLesson,
  useSession,
} from '../model/lesson-session.store'
import {
  type StepId,
  firstOpenStep,
  isStepId,
  isStepOpen,
  nextStep,
} from '../model/lesson-steps'
import { LessonHeader } from './LessonHeader'
import { GrammarStep } from './steps/GrammarStep'
import { IntroStep } from './steps/IntroStep'
import { PracticeStep } from './steps/PracticeStep'
import { ReadingStep } from './steps/ReadingStep'
import { SummaryStep } from './steps/SummaryStep'
import { WordsStep } from './steps/WordsStep'

interface LessonPlayerProps {
  lesson: PublicLesson
  step: string | undefined
}

export function LessonPlayer({ lesson, step }: LessonPlayerProps) {
  const session = useSession(lesson.id)

  if (!isStepId(step) || !isStepOpen(step, lesson, session)) {
    return (
      <Navigate
        to={paths.lesson(lesson.id, firstOpenStep(lesson, session))}
        replace
      />
    )
  }
  return (
    <div className="mx-auto flex min-h-dvh max-w-160 flex-col px-4 pb-6 sm:min-h-[min(100dvh,44rem)] sm:px-6">
      <title>{`${lesson.title} · EnglishPath`}</title>
      <LessonHeader lesson={lesson} session={session} currentStep={step} />
      <Step key={step} lesson={lesson} step={step} />
    </div>
  )
}

function Step({ lesson, step }: { lesson: PublicLesson; step: StepId }) {
  const navigate = useNavigate()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    // Keyboard and screen reader continue from the new step, not from the old button.
    if (!mainRef.current?.contains(document.activeElement)) {
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [])

  const goTo = (target: StepId) => {
    void navigate(paths.lesson(lesson.id, target))
  }
  const goNext = () => goTo(nextStep(step))
  const finishViewing = (viewed: ViewedStep) => () => {
    markStepViewed(lesson.id, viewed)
    goNext()
  }
  const restart = () => {
    restartLesson(lesson.id)
    goTo('intro')
  }

  return (
    <main
      ref={mainRef}
      tabIndex={-1}
      className="flex flex-1 flex-col gap-6 pt-4 outline-none"
    >
      {step === 'intro' && (
        <IntroStep lesson={lesson} onDone={finishViewing('intro')} />
      )}
      {step === 'words' && (
        <WordsStep lesson={lesson} onDone={finishViewing('words')} />
      )}
      {step === 'grammar' && (
        <GrammarStep lesson={lesson} onDone={finishViewing('grammar')} />
      )}
      {step === 'reading' && <ReadingStep lesson={lesson} onDone={goNext} />}
      {step === 'practice' && <PracticeStep lesson={lesson} onDone={goNext} />}
      {step === 'summary' && (
        <SummaryStep lesson={lesson} onRestart={restart} />
      )}
    </main>
  )
}
