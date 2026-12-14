import type { Level } from '@englishpath/domain'

export interface PlannedLesson {
  title: string
  topic: string
}

// Position in the list is the number: the first unit is unit 1.
export interface CourseUnit {
  title: string
  topic?: string
  lessons: PlannedLesson[]
}

export interface CourseLevel {
  level: Level
  name: string
  outcome: string
  units: CourseUnit[]
}

export function lessonCount({ units }: CourseLevel): number {
  return units.reduce((count, unit) => count + unit.lessons.length, 0)
}
