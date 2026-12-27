import type {
  BestPercentByLesson,
  LessonStatus,
  LessonSummary,
} from '@englishpath/domain'
import type { CourseLevel } from '@/entities/course'
import { lessonAccess } from '@/entities/lesson-progress'

export type MapLesson =
  | {
      type: 'available'
      number: number
      topic?: string
      lesson: LessonSummary
      status: LessonStatus
    }
  | { type: 'planned'; number: number; topic: string; title: string }

export interface MapUnit {
  number: number
  title: string
  topic?: string
  lessons: MapLesson[]
}

export function buildLevelMap(
  { level, units }: CourseLevel,
  lessons: LessonSummary[],
  bestPercents: BestPercentByLesson,
): MapUnit[] {
  const levelLessons = lessons.filter((lesson) => lesson.level === level)

  return numbersUpTo(
    units.length,
    levelLessons.map(({ unit }) => unit),
  ).map((unitNumber) => {
    const unit = units[unitNumber - 1]
    const planned = unit?.lessons ?? []
    const available = levelLessons.filter((item) => item.unit === unitNumber)

    return {
      number: unitNumber,
      title: unit?.title ?? `Юніт ${unitNumber}`,
      topic: unit?.topic,
      lessons: numbersUpTo(
        planned.length,
        available.map((item) => item.lesson),
      ).flatMap((number): MapLesson[] => {
        const plan = planned[number - 1]
        const lesson = available.find((item) => item.lesson === number)
        if (lesson) {
          const status = lessonAccess(lessons, lesson.id, bestPercents)
          return [
            { type: 'available', number, topic: plan?.topic, lesson, status },
          ]
        }
        return plan ? [{ type: 'planned', number, ...plan }] : []
      }),
    }
  })
}

export function levelProgress(units: MapUnit[]): {
  passed: number
  total: number
} {
  const lessons = units.flatMap((unit) => unit.lessons)
  return {
    passed: lessons.filter(
      (item) => item.type === 'available' && item.status === 'passed',
    ).length,
    total: lessons.length,
  }
}

function numbersUpTo(count: number, others: number[]): number[] {
  return Array.from(
    { length: Math.max(count, ...others) },
    (_, index) => index + 1,
  )
}
