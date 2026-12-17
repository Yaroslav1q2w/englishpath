import type { BestPercentByLesson } from '@englishpath/domain'
import type { MapLesson, MapUnit } from '../model/level-map'
import { AvailableLesson } from './AvailableLesson'
import { LessonMarker, type LessonMarkerState } from './LessonMarker'

interface UnitPathProps {
  unit: MapUnit
  nextLessonId: string | undefined
  bestPercents: BestPercentByLesson
}

export function UnitPath({ unit, nextLessonId, bestPercents }: UnitPathProps) {
  return (
    <section className="grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-10">
      <div className="grid content-start gap-1 self-start lg:sticky lg:top-24">
        <p className="text-sm font-medium text-sage-strong">
          Юніт {unit.number}
        </p>
        <h2 className="heading text-2xl">{unit.title}</h2>
      </div>
      <ol className="border-t-2 border-foreground">
        {unit.lessons.map((item) => (
          <li
            key={item.number}
            className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b py-5 sm:gap-x-6"
          >
            <LessonMarker
              state={markerState(item, nextLessonId)}
              number={item.number}
            />
            {item.type === 'available' ? (
              <AvailableLesson
                {...item}
                isNext={item.lesson.id === nextLessonId}
                bestPercent={bestPercents[item.lesson.id]}
              />
            ) : (
              <div className="grid content-start gap-0.5 pt-1 text-muted-foreground">
                <h3 className="heading text-lg">{item.title}</h3>
                <p className="text-sm">{item.topic} · Скоро</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

function markerState(
  item: MapLesson,
  nextLessonId: string | undefined,
): LessonMarkerState {
  if (item.type === 'planned') return 'planned'
  return item.lesson.id === nextLessonId ? 'next' : item.status
}
