import { useState } from 'react'
import { getCourseLevel, lessonCount } from '@/entities/course'
import { HOME_SECTIONS } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { PACES, type Pace, finishDate, lessonsByWeek } from '../model/pace'

const LEVEL = getCourseLevel('A2')
const LESSONS = lessonCount(LEVEL)

const dateFormat = new Intl.DateTimeFormat('uk', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function PacePlanner() {
  const [today] = useState(() => new Date())
  const [pace, setPace] = useState<Pace>(2)
  const weeks = lessonsByWeek(LESSONS, pace)

  return (
    <section
      id={HOME_SECTIONS.pace}
      className="grid scroll-mt-24 gap-10 lg:grid-cols-2 lg:gap-16"
    >
      <div className="grid content-start gap-8">
        <div className="grid gap-3">
          <h2 className="heading text-3xl sm:text-4xl">Скільки це триває</h2>
          <p className="max-w-[44ch] text-lg">
            У програмі {LEVEL.level} — {LESSONS} занять. Скільки встигаєш на
            тиждень?
          </p>
        </div>
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-sage-strong">
            Занять на тиждень
          </legend>
          <div className="grid max-w-96 grid-cols-3 gap-2">
            {PACES.map((option) => (
              <label
                key={option}
                className="heading grid min-h-14 cursor-pointer place-items-center rounded-md border border-input text-xl transition-colors duration-150 hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name="pace"
                  value={option}
                  checked={option === pace}
                  onChange={() => setPace(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="grid content-start gap-8">
        <p aria-live="polite" className="grid gap-1">
          <span className="heading text-4xl sm:text-6xl">
            {plural(weeks.length, 'тиждень', 'тижні', 'тижнів')}
          </span>
          <span className="text-lg">
            Почни сьогодні — і закінчиш {LEVEL.level} до{' '}
            <span className="whitespace-nowrap">
              {dateFormat.format(finishDate(today, weeks.length))}
            </span>
          </span>
        </p>
        <WeekDots weeks={weeks} />
      </div>
    </section>
  )
}

function WeekDots({ weeks }: { weeks: number[] }) {
  return (
    <div className="grid gap-3">
      <p className="text-sm text-sage-strong">
        Стовпчик — тиждень, крапка — заняття
      </p>
      <div className="flex h-26 items-start gap-1.5" aria-hidden>
        {weeks.map((lessons, week) => (
          <div key={week} className="grid max-w-4 flex-1 gap-1.5">
            {Array.from({ length: lessons }, (_, lesson) => (
              <span
                key={lesson}
                className="aspect-square rounded-full bg-sage-strong"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
