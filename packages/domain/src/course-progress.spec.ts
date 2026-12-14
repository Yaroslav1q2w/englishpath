import { lessonStatus, nextLesson } from './course-progress.js'

const lessons = [
  { id: 'a1-u01-l01', level: 'A1' },
  { id: 'a1-u01-l02', level: 'A1' },
  { id: 'a2-u01-l01', level: 'A2' },
  { id: 'a2-u01-l02', level: 'A2' },
  { id: 'a2-u01-l03', level: 'A2' },
] as const

describe('lessonStatus', () => {
  it('opens the first lesson of every level', () => {
    expect(lessonStatus(lessons, 'a1-u01-l01', {})).toBe('open')
    expect(lessonStatus(lessons, 'a2-u01-l01', {})).toBe('open')
  })

  it.each([
    { percent: 79, expected: 'locked' },
    { percent: 80, expected: 'open' },
  ])(
    'is $expected when the previous lesson has $percent%',
    ({ percent, expected }) => {
      const results = { 'a2-u01-l01': percent }

      expect(lessonStatus(lessons, 'a2-u01-l02', results)).toBe(expected)
    },
  )

  it('is passed from 80%', () => {
    expect(lessonStatus(lessons, 'a2-u01-l01', { 'a2-u01-l01': 80 })).toBe(
      'passed',
    )
  })

  it('keeps a lesson with a result open, even if the previous one is not passed', () => {
    expect(lessonStatus(lessons, 'a2-u01-l03', { 'a2-u01-l03': 40 })).toBe(
      'open',
    )
  })

  it('locks a lesson that is not in the course', () => {
    expect(lessonStatus(lessons, 'b1-u01-l01', {})).toBe('locked')
  })
})

describe('nextLesson', () => {
  it('is the first lesson of the course for a new user', () => {
    expect(nextLesson(lessons, {})?.id).toBe('a1-u01-l01')
  })

  it('stays on a lesson until it is passed', () => {
    expect(nextLesson(lessons, { 'a1-u01-l01': 60 })?.id).toBe('a1-u01-l01')
    expect(nextLesson(lessons, { 'a1-u01-l01': 90 })?.id).toBe('a1-u01-l02')
  })

  it('does not send a user of a higher level back to a lower one', () => {
    expect(nextLesson(lessons, { 'a2-u01-l01': 90 })?.id).toBe('a2-u01-l02')
  })

  it('goes to the next level after the last lesson of a level', () => {
    const results = { 'a1-u01-l01': 90, 'a1-u01-l02': 90 }

    expect(nextLesson(lessons, results)?.id).toBe('a2-u01-l01')
  })

  it('is undefined when everything is passed or there are no lessons', () => {
    const passed = Object.fromEntries(lessons.map(({ id }) => [id, 100]))

    expect(nextLesson(lessons, passed)).toBeUndefined()
    expect(nextLesson([], {})).toBeUndefined()
  })
})
