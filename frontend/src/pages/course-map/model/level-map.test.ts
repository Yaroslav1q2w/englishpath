import type { LessonSummary } from '@englishpath/domain'
import type { CourseLevel } from '@/entities/course'
import { buildLevelMap, levelProgress } from './level-map'

function summary(unit: number, lesson: number): LessonSummary {
  return {
    id: `a2-u0${unit}-l0${lesson}`,
    level: 'A2',
    unit,
    lesson,
    title: `API ${unit}.${lesson}`,
    intro: '',
    minutes: 80,
    wordCount: 20,
    exerciseCount: 10,
  }
}

const course: CourseLevel = {
  level: 'A2',
  name: 'Базовий',
  outcome: '',
  units: [
    {
      title: 'Люди',
      lessons: [
        { title: 'План 1.1', topic: 'Present Simple' },
        { title: 'План 1.2', topic: 'Past Simple' },
        { title: 'План 1.3', topic: 'Past Continuous' },
      ],
    },
    { title: 'Місто', lessons: [{ title: 'План 2.1', topic: 'Артиклі' }] },
  ],
}

describe('buildLevelMap', () => {
  it('shows lessons from the API and fills the rest from the programme', () => {
    const [people, city] = buildLevelMap(
      course,
      [summary(1, 1), summary(1, 2)],
      { 'a2-u01-l01': 90 },
    )

    expect(people.lessons).toMatchObject([
      { type: 'available', status: 'passed', lesson: { title: 'API 1.1' } },
      { type: 'available', status: 'open', lesson: { title: 'API 1.2' } },
      { type: 'planned', number: 3, title: 'План 1.3' },
    ])
    expect(city.lessons).toMatchObject([{ type: 'planned', title: 'План 2.1' }])
  })

  it('keeps a lesson that the programme does not know about', () => {
    const units = buildLevelMap(course, [summary(3, 1)], {})

    expect(units[2]).toMatchObject({
      number: 3,
      title: 'Юніт 3',
      lessons: [{ type: 'available', lesson: { title: 'API 3.1' } }],
    })
  })

  it('ignores lessons of other levels', () => {
    const other: LessonSummary = { ...summary(1, 1), level: 'A1' }

    expect(buildLevelMap(course, [other], {})[0].lessons[0].type).toBe(
      'planned',
    )
  })
})

describe('levelProgress', () => {
  it('counts passed lessons out of all lessons of the programme', () => {
    const units = buildLevelMap(course, [summary(1, 1), summary(1, 2)], {
      'a2-u01-l01': 90,
      'a2-u01-l02': 50,
    })

    expect(levelProgress(units)).toEqual({ passed: 1, total: 4 })
  })
})
