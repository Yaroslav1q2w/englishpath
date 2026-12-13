import type { PublicLesson, PublicTask } from '@englishpath/domain'
import type { LessonSession } from './lesson-session.store'

export const LESSON_STEPS = [
  { id: 'intro', title: 'Вступ' },
  { id: 'words', title: 'Слова' },
  { id: 'grammar', title: 'Граматика' },
  { id: 'reading', title: 'Читання' },
  { id: 'practice', title: 'Практика' },
  { id: 'summary', title: 'Підсумок' },
] as const

export type StepId = (typeof LESSON_STEPS)[number]['id']

export function isStepId(value: string | undefined): value is StepId {
  return LESSON_STEPS.some((step) => step.id === value)
}

export function allTasks(lesson: PublicLesson): PublicTask[] {
  return [...lesson.reading.questions, ...lesson.exercises]
}

export function isStepDone(
  step: StepId,
  lesson: PublicLesson,
  session: LessonSession,
): boolean {
  switch (step) {
    case 'intro':
    case 'words':
    case 'grammar':
      return session.viewedSteps.includes(step)
    case 'reading':
      return isEveryTaskChecked(lesson.reading.questions, session)
    case 'practice':
      return isEveryTaskChecked(lesson.exercises, session)
    case 'summary':
      return false
  }
}

export function firstOpenStep(
  lesson: PublicLesson,
  session: LessonSession,
): StepId {
  const step = LESSON_STEPS.find(({ id }) => !isStepDone(id, lesson, session))
  return step?.id ?? 'summary'
}

export function isStepOpen(
  step: StepId,
  lesson: PublicLesson,
  session: LessonSession,
): boolean {
  return stepIndex(step) <= stepIndex(firstOpenStep(lesson, session))
}

export function nextStep(step: StepId): StepId {
  return LESSON_STEPS[stepIndex(step) + 1]?.id ?? 'summary'
}

export function isEveryTaskChecked(
  tasks: PublicTask[],
  session: LessonSession,
): boolean {
  return tasks.every((task) => task.taskId in session.results)
}

function stepIndex(step: StepId): number {
  return LESSON_STEPS.findIndex(({ id }) => id === step)
}
