import { calculateScore } from './score.js'

describe('calculateScore', () => {
  it.each([
    { correct: 11, total: 11, percent: 100, passed: true },
    { correct: 9, total: 11, percent: 81, passed: true },
    { correct: 8, total: 11, percent: 72, passed: false },
    { correct: 4, total: 5, percent: 80, passed: true },
    { correct: 0, total: 11, percent: 0, passed: false },
    { correct: 29, total: 100, percent: 29, passed: false },
  ])('$correct of $total -> $percent%, passed: $passed', (expected) => {
    expect(calculateScore(expected.correct, expected.total)).toEqual(expected)
  })
})
