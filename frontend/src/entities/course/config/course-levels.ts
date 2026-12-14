import type { Level } from '@englishpath/domain'
import type { CourseLevel } from '../model/course-level'
import { A1_UNITS } from './a1-units'
import { A2_UNITS } from './a2-units'

const LEVELS: Record<Level, Omit<CourseLevel, 'level'>> = {
  A1: {
    name: 'Початковий',
    outcome: 'Розповідаєш про себе, сім’ю і свій день простими реченнями.',
    units: A1_UNITS,
  },
  A2: {
    name: 'Базовий',
    outcome:
      'Говориш про минуле, плани й досвід. Даєш собі раду в подорожі, магазині й кафе.',
    units: A2_UNITS,
  },
  B1: {
    name: 'Середній',
    outcome: 'Підтримуєш розмову на знайомі теми й пояснюєш свою думку.',
    units: [],
  },
  B2: {
    name: 'Вище середнього',
    outcome: 'Вільно читаєш, працюєш і сперечаєшся англійською.',
    units: [],
  },
}

export function getCourseLevel(level: Level): CourseLevel {
  return { level, ...LEVELS[level] }
}

export const COURSE_LEVELS: CourseLevel[] = (
  Object.keys(LEVELS) as Level[]
).map(getCourseLevel)
