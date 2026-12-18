import {
  type PublicExerciseSet,
  type PublicLesson,
  type Score,
  calculateScore,
} from '@englishpath/domain'
import type { LessonSession, SetResults } from './lesson-session.store'
import {
  type OutlineEntry,
  type OutlineSection,
  outlineEntries,
  requiredEntries,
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

export function entryStatus(
  entry: OutlineEntry,
  lesson: PublicLesson,
  session: LessonSession,
): PageStatus {
  switch (entry.kind) {
    case 'exercise':
      return setStatus(entry.set, session.results[entry.id])
    case 'test': {
      const score = testScore(lesson, session)
      if (!score) return 'new'
      return score.passed ? 'done' : 'mistakes'
    }
    default:
      return session.visited.includes(entry.id) ? 'done' : 'new'
  }
}

export function lessonProgress(
  outline: OutlineSection[],
  lesson: PublicLesson,
  session: LessonSession,
): { done: number; total: number } {
  const entries = requiredEntries(outline)
  const done = entries.filter(
    (entry) => entryStatus(entry, lesson, session) === 'done',
  ).length
  return { done, total: entries.length }
}

// Where to continue: the first required entry that isn't done yet.
export function resumeEntry(
  outline: OutlineSection[],
  lesson: PublicLesson,
  session: LessonSession,
): OutlineEntry {
  const [overview] = outlineEntries(outline)
  const isStarted = session.visited.length > 0
  if (!isStarted) return overview
  return (
    requiredEntries(outline).find(
      (entry) => entryStatus(entry, lesson, session) !== 'done',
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
