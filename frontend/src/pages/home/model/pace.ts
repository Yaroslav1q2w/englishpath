export const PACES = [2, 3, 5] as const

export type Pace = (typeof PACES)[number]

export function lessonsByWeek(lessons: number, perWeek: number): number[] {
  return Array.from({ length: Math.ceil(lessons / perWeek) }, (_, week) =>
    Math.min(perWeek, lessons - week * perWeek),
  )
}

export function finishDate(start: Date, weeks: number): Date {
  const date = new Date(start)
  date.setDate(date.getDate() + weeks * 7)
  return date
}
