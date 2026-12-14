import { finishDate, lessonsByWeek } from './pace'

describe('lessonsByWeek', () => {
  it.each([
    { lessons: 6, perWeek: 3, expected: [3, 3] },
    { lessons: 7, perWeek: 3, expected: [3, 3, 1] },
    { lessons: 2, perWeek: 5, expected: [2] },
  ])(
    'splits $lessons lessons by $perWeek a week',
    ({ lessons, perWeek, expected }) => {
      expect(lessonsByWeek(lessons, perWeek)).toEqual(expected)
    },
  )
})

describe('finishDate', () => {
  it('adds weeks across a year and does not change the start', () => {
    const start = new Date(2026, 11, 14)

    expect(finishDate(start, 13)).toEqual(new Date(2027, 2, 15))
    expect(start).toEqual(new Date(2026, 11, 14))
  })
})
