import type { LessonSummary } from '@englishpath/domain'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { CourseLevel } from '@/entities/course'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'

interface LevelHeaderProps {
  course: CourseLevel
  next: LessonSummary | undefined
  progress: { passed: number; total: number }
  isAvailable: boolean
}

export function LevelHeader({
  course,
  next,
  progress,
  isAvailable,
}: LevelHeaderProps) {
  return (
    <header className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
      <div className="grid gap-3">
        <h1 className="heading text-4xl sm:text-6xl">
          {course.level} <span className="text-sage-strong">{course.name}</span>
        </h1>
        <p className="max-w-[52ch] text-lg text-muted-foreground">
          {course.outcome}
        </p>
      </div>
      <div className="grid gap-5 rounded-2xl bg-secondary p-6">
        {isAvailable ? (
          <LevelProgress {...progress} />
        ) : (
          <p>
            Уроки цього рівня ще готуємо.
            {next && ` Зараз відкрито ${next.level}.`}
          </p>
        )}
        <NextAction level={course.level} next={next} />
      </div>
    </header>
  )
}

function LevelProgress({ passed, total }: { passed: number; total: number }) {
  return (
    <div className="grid gap-3">
      <p>
        <span className="heading text-2xl">
          {plural(passed, 'заняття', 'заняття', 'занять')}
        </span>{' '}
        пройдено з {total}
      </p>
      <Progress
        value={(passed / total) * 100}
        className="bg-card"
        aria-hidden
      />
    </div>
  )
}

function NextAction({
  level,
  next,
}: Pick<LevelHeaderProps, 'next'> & { level: string }) {
  if (!next) return <p>Усі відкриті уроки пройдено. Нові вже готуємо.</p>

  const isThisLevel = next.level === level
  return (
    <Button asChild>
      <Link to={isThisLevel ? paths.lesson(next.id) : paths.course(next.level)}>
        {isThisLevel
          ? `Урок ${next.lesson}: ${next.title}`
          : `Перейти до ${next.level}`}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
}
