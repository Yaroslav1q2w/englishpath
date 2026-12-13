import type { Lesson } from './lesson.schema.js'
import type { LessonAnswers } from './task.js'

/** A lesson is passed from this percentage of correct tasks. */
export const PASS_PERCENT = 80

export interface Score {
  correct: number
  total: number
  /** Rounded down, 0-100. */
  percent: number
  passed: boolean
}

/** Score of a lesson. A task without an answer counts as not correct. */
export function calculateScore(lesson: Lesson, answers: LessonAnswers): Score {
  const answered = Object.keys(answers).length
  throw new Error(`Not implemented: calculateScore(${lesson.id}, ${answered})`)
}
