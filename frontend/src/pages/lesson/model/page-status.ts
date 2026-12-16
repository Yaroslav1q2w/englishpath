import {
  type PublicExerciseSet,
  type PublicLesson,
  type Score,
  calculateScore,
} from '@englishpath/domain'
import type { LessonSession, SetResults } from './lesson-session.store'
import {
  type OutlinePage,
  type OutlineSection,
  outlinePages,
  requiredPages,
} from './lesson-outline'

export type PageStatus = 'new' | 'done' | 'mistakes'

export function setStatus(
  set: PublicExerciseSet,
  results: SetResults | undefined,
): PageStatus {
  const checked = Object.values(results ?? {})
  if (checked.length === 0) return 'new'
  const isAllCorrect =
    checked.length === set.items.length &&
    checked.every(({ correct }) => correct)
  return isAllCorrect ? 'done' : 'mistakes'
}

export function pageStatus(
  page: OutlinePage,
  lesson: PublicLesson,
  session: LessonSession,
): PageStatus {
  switch (page.kind) {
    case 'exercise':
      return setStatus(page.set, session.results[page.id])
    case 'test': {
      const score = testScore(lesson, session)
      if (!score) return 'new'
      return score.passed ? 'done' : 'mistakes'
    }
    default:
      return session.visited.includes(page.id) ? 'done' : 'new'
  }
}

export function lessonProgress(
  outline: OutlineSection[],
  lesson: PublicLesson,
  session: LessonSession,
): { done: number; total: number } {
  const pages = requiredPages(outline)
  const done = pages.filter(
    (page) => pageStatus(page, lesson, session) === 'done',
  ).length
  return { done, total: pages.length }
}

// Where to continue: the first required page that isn't done yet.
export function resumePage(
  outline: OutlineSection[],
  lesson: PublicLesson,
  session: LessonSession,
): OutlinePage {
  const [overview] = outlinePages(outline)
  const isStarted = session.visited.length > 0
  if (!isStarted) return overview
  return (
    requiredPages(outline).find(
      (page) => pageStatus(page, lesson, session) !== 'done',
    ) ?? overview
  )
}

export function testSets(lesson: PublicLesson): PublicExerciseSet[] {
  return lesson.exercises.filter(({ section }) => section === 'test')
}

// Null until every item of the test has a result.
export function testScore(
  lesson: PublicLesson,
  session: LessonSession,
): Score | null {
  const results = testSets(lesson).flatMap((set) =>
    set.items.map((item) => session.results[set.id]?.[item.id]),
  )
  if (results.length === 0 || results.some((result) => !result)) return null
  const correct = results.filter((result) => result?.correct).length
  return calculateScore(correct, results.length)
}
