/** A lesson is passed from this percentage of correct tasks. */
export const PASS_PERCENT = 80

export interface Score {
  correct: number
  total: number
  /** Rounded down, 0-100. */
  percent: number
  passed: boolean
}

/** Score of a lesson: `correct` tasks out of all its tasks (`total`, at least 1). */
export function calculateScore(correct: number, total: number): Score {
  throw new Error(`Not implemented: calculateScore(${correct}, ${total})`)
}
