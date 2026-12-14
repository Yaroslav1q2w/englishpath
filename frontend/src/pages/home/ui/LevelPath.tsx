import type { CSSProperties } from 'react'
import { type Level, nextLesson } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Link } from 'react-router'
import { COURSE_LEVELS, lessonCount } from '@/entities/course'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { HOME_SECTIONS, paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'

const NODE_RADIUS = 28
const STEP_HEIGHT = 56
const COLUMN_WIDTH = 100
const LINE_WIDTH = (COURSE_LEVELS.length - 1) * COLUMN_WIDTH

export function LevelPath() {
  const { data: lessons } = useQuery(lessonQueries.list())
  const currentLevel = nextLesson(lessons ?? [], useBestPercents())?.level

  return (
    <section
      id={HOME_SECTIONS.levels}
      className="grid scroll-mt-24 gap-10 lg:gap-0"
    >
      <h2 className="heading max-w-[14ch] text-3xl sm:text-4xl">
        Чотири рівні, один шлях
      </h2>
      <ol className="relative grid gap-8 md:grid-cols-4 md:gap-0">
        <RisingLine />
        {COURSE_LEVELS.map((course, index) => {
          const available = lessons?.filter(
            ({ level }) => level === course.level,
          ).length
          return (
            <li
              key={course.level}
              style={
                {
                  '--rise': `${(COURSE_LEVELS.length - 1 - index) * STEP_HEIGHT}px`,
                } as CSSProperties
              }
              className="relative md:mt-(--rise)"
            >
              <Link
                to={paths.course(course.level)}
                className="group grid grid-cols-[auto_1fr] gap-x-5 rounded-lg md:grid-cols-1 md:gap-y-5 md:pr-8"
              >
                <LevelNode
                  level={course.level}
                  isCurrent={course.level === currentLevel}
                />
                <span className="grid gap-1.5">
                  <span className="heading text-xl underline-offset-4 group-hover:underline">
                    {course.name}
                  </span>
                  <span className="text-muted-foreground">
                    {course.outcome}
                  </span>
                  <span className="min-h-5 text-sm font-medium text-sage-strong">
                    {available !== undefined &&
                      levelStatus(available, lessonCount(course))}
                  </span>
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

function LevelNode({ level, isCurrent }: { level: Level; isCurrent: boolean }) {
  return (
    <span
      className={cn(
        'heading grid size-14 place-items-center rounded-full border-2 text-lg transition-colors duration-150',
        isCurrent
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-sage bg-background group-hover:bg-secondary',
      )}
    >
      {level}
    </span>
  )
}

function RisingLine() {
  const top = (index: number) =>
    (COURSE_LEVELS.length - 1 - index) * STEP_HEIGHT + NODE_RADIUS
  const path = COURSE_LEVELS.slice(1).reduce(
    (line, _, index) => {
      const start = index * COLUMN_WIDTH
      const middle = start + COLUMN_WIDTH / 2
      const end = start + COLUMN_WIDTH
      return `${line} C${middle} ${top(index)} ${middle} ${top(index + 1)} ${end} ${top(index + 1)}`
    },
    `M0 ${top(0)}`,
  )
  const height = top(0) + NODE_RADIUS

  return (
    <>
      <span
        aria-hidden
        className="absolute top-7 bottom-20 left-7 -translate-x-1/2 border-l-2 border-sage md:hidden"
      />
      <svg
        viewBox={`0 0 ${LINE_WIDTH} ${height}`}
        preserveAspectRatio="none"
        style={{ height }}
        className="absolute top-0 left-7 w-3/4 overflow-visible max-md:hidden"
        aria-hidden
      >
        <path
          d={path}
          fill="none"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="stroke-sage"
        />
      </svg>
    </>
  )
}
