import type { LessonSummary } from './api.js'
import { isPassed } from './score.js'

type CourseLesson = Pick<LessonSummary, 'id' | 'level'>

export type BestPercentByLesson = Readonly<Record<string, number | undefined>>

export type LessonStatus = 'passed' | 'open' | 'locked'

export function lessonStatus(
  lessons: readonly CourseLesson[],
  lessonId: string,
  bestPercents: BestPercentByLesson,
): LessonStatus {
  const percent = bestPercents[lessonId]
  if (percent !== undefined) return isPassed(percent) ? 'passed' : 'open'

  const index = lessons.findIndex(({ id }) => id === lessonId)
  if (index === -1) return 'locked'

  const previous = lessons[index - 1]
  const isFirstInLevel = previous?.level !== lessons[index].level
  return isFirstInLevel || hasPassed(previous.id, bestPercents)
    ? 'open'
    : 'locked'
}

export function nextLesson<L extends CourseLesson>(
  lessons: readonly L[],
  bestPercents: BestPercentByLesson,
): L | undefined {
  const lastStarted = lessons.findLast(
    ({ id }) => bestPercents[id] !== undefined,
  )
  const firstOfLevel = lastStarted
    ? lessons.findIndex(({ level }) => level === lastStarted.level)
    : 0
  return lessons
    .slice(firstOfLevel)
    .find(({ id }) => !hasPassed(id, bestPercents))
}

function hasPassed(
  lessonId: string,
  bestPercents: BestPercentByLesson,
): boolean {
  return isPassed(bestPercents[lessonId] ?? 0)
}
