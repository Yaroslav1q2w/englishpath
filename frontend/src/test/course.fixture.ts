import type { LessonSummary } from '@englishpath/domain'

function lesson(number: number, title: string): LessonSummary {
  return {
    id: `a2-u01-l0${number}`,
    level: 'A2',
    unit: 1,
    lesson: number,
    title,
    intro: `Про що урок ${number}.`,
    minutes: 80,
    wordCount: 20,
    exerciseCount: 10,
  }
}

export const firstLesson = lesson(1, 'Тестовий урок')
export const secondLesson = lesson(2, 'Другий урок')
export const courseFixture = [firstLesson, secondLesson]
