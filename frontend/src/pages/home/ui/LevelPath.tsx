import { nextLesson } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Link } from 'react-router'
import { COURSE_LEVELS, lessonCount } from '@/entities/course'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { HOME_SECTIONS, paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'

export function LevelPath() {
  const { data: lessons } = useQuery(lessonQueries.list())
  const currentLevel = nextLesson(lessons ?? [], useBestPercents())?.level

  return (
    <section id={HOME_SECTIONS.levels} className="grid scroll-mt-24 gap-8">
      <h2 className="heading text-3xl sm:text-4xl">Рівні від A1 до B2</h2>
      <ol className="grid divide-y border-y md:grid-cols-4 md:divide-x md:divide-y-0">
        {COURSE_LEVELS.map((course) => {
          const available = lessons?.filter(
            ({ level }) => level === course.level,
          ).length
          return (
            <li
              key={course.level}
              className="py-6 md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <Link
                to={paths.course(course.level)}
                className="group grid gap-3 rounded-md"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={cn(
                      'font-serif text-5xl font-semibold tracking-tight',
                      available === 0 && 'text-sage',
                    )}
                  >
                    {course.level}
                  </span>
                  {course.level === currentLevel && (
                    <span className="text-sm font-semibold text-sage-strong">
                      Ти тут
                    </span>
                  )}
                </span>
                <span className="grid gap-1">
                  <span className="font-semibold decoration-sage decoration-2 underline-offset-4 group-hover:underline">
                    {course.name}
                  </span>
                  <span>{course.outcome}</span>
                </span>
                <span className="min-h-5 text-sm text-sage-strong">
                  {available !== undefined &&
                    levelStatus(available, lessonCount(course))}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function levelStatus(available: number, planned: number): string {
  if (available === 0) return 'Уроки готуємо'
  return `Відкрито ${plural(available, 'урок', 'уроки', 'уроків')} з ${planned}`
}
