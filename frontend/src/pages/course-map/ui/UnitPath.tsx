import type { BestPercentByLesson } from '@englishpath/domain'
import type { MapLesson, MapUnit } from '../model/level-map'
import { AvailableLesson } from './AvailableLesson'
import { PathNode, type PathNodeState } from './PathNode'

interface UnitPathProps {
  unit: MapUnit
  nextLessonId: string | undefined
  bestPercents: BestPercentByLesson
}

export function UnitPath({ unit, nextLessonId, bestPercents }: UnitPathProps) {
  return (
    <section className="grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-8">
      <div className="grid content-start gap-1 self-start lg:sticky lg:top-24">
        <p className="text-sm font-medium text-sage-strong">
          Юніт {unit.number}
        </p>
        <h2 className="heading text-2xl">{unit.title}</h2>
      </div>
      <ol>
        {unit.lessons.map((item, index) => (
          <li
            key={item.number}
            className="relative grid grid-cols-[3.75rem_1fr] gap-x-3 pb-4 last:pb-0 sm:grid-cols-[5rem_1fr] sm:gap-x-5"
          >
            <PathNode
              state={nodeState(item, nextLessonId)}
              number={item.number}
              side={index % 2 === 0 ? 'left' : 'right'}
              isLast={index === unit.lessons.length - 1}
            />
            {item.type === 'available' ? (
              <AvailableLesson
                {...item}
                isNext={item.lesson.id === nextLessonId}
                bestPercent={bestPercents[item.lesson.id]}
              />
            ) : (
              <div className="grid content-start gap-0.5 px-5 py-3 text-muted-foreground">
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

function nodeState(
  item: MapLesson,
  nextLessonId: string | undefined,
): PathNodeState {
  if (item.type === 'planned') return 'planned'
  return item.lesson.id === nextLessonId ? 'next' : item.status
}
