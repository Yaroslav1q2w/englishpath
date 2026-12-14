import {
  type BestPercentByLesson,
  type LessonSummary,
  nextLesson,
} from '@englishpath/domain'
import type { CourseLevel } from '@/entities/course'
import { type MapUnit, buildLevelMap, levelProgress } from '../model/level-map'
import { LevelHeader } from './LevelHeader'
import { PlannedUnits } from './PlannedUnits'
import { UnitPath } from './UnitPath'

interface LevelMapProps {
  course: CourseLevel
  lessons: LessonSummary[]
  bestPercents: BestPercentByLesson
}

export function LevelMap({ course, lessons, bestPercents }: LevelMapProps) {
  const units = buildLevelMap(course, lessons, bestPercents)
  const next = nextLesson(lessons, bestPercents)
  const startedUnits = units.filter(hasAvailableLesson)
  const plannedUnits = units.filter((unit) => !hasAvailableLesson(unit))

  return (
    <>
      <LevelHeader
        course={course}
        next={next}
        progress={levelProgress(units)}
        isAvailable={startedUnits.length > 0}
      />
      {startedUnits.map((unit) => (
        <UnitPath
          key={unit.number}
          unit={unit}
          nextLessonId={next?.id}
          bestPercents={bestPercents}
        />
      ))}
      {plannedUnits.length > 0 && (
        <PlannedUnits
          title={startedUnits.length > 0 ? 'Далі в курсі' : 'Програма рівня'}
          units={plannedUnits}
        />
      )}
    </>
  )
}

function hasAvailableLesson(unit: MapUnit): boolean {
  return unit.lessons.some(({ type }) => type === 'available')
}
