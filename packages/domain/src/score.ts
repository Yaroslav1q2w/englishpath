export const PASS_PERCENT = 80

export interface Score {
  correct: number
  total: number
  percent: number
  passed: boolean
}

export function calculateScore(correct: number, total: number): Score {
  // Multiply first: correct / total * 100 loses precision (0.29 * 100 = 28.999…).
  const percent = Math.floor((correct * 100) / total)
  return { correct, total, percent, passed: isPassed(percent) }
}

export function isPassed(percent: number): boolean {
  return percent >= PASS_PERCENT
}
