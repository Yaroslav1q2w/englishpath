import type { MapUnit } from '../model/level-map'

interface PlannedUnitsProps {
  title: string
  units: MapUnit[]
}

export function PlannedUnits({ title, units }: PlannedUnitsProps) {
  return (
    <section className="grid gap-8 border-t pt-10 lg:pt-14">
      <div className="grid gap-2">
        <h2 className="heading text-3xl">{title}</h2>
        <p className="text-muted-foreground">
          Ці уроки ще готуємо, але теми вже відомі.
        </p>
      </div>
      <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {units.map((unit) => (
          <li key={unit.number} className="grid content-start gap-4">
            <div className="grid gap-1">
              <p className="text-sm font-medium text-sage-strong">
                Юніт {unit.number}
              </p>
              <h3 className="heading text-xl">{unit.title}</h3>
              {unit.topic && (
                <p className="text-muted-foreground">{unit.topic}</p>
              )}
            </div>
            {unit.lessons.length > 0 && (
              <ul className="grid gap-3 border-l-2 border-secondary pl-4">
                {unit.lessons.map(
                  (item) =>
                    item.type === 'planned' && (
                      <li key={item.number}>
                        <p>{item.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.topic}
                        </p>
                      </li>
                    ),
                )}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
