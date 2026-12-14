import { useMemo, useState } from 'react'
import {
  PASS_PERCENT,
  type PublicLesson,
  type PublicTask,
  nextLesson,
} from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'
import { answerText, lessonWords, taskText } from '../../model/answer-text'
import { lessonResult } from '../../model/lesson-result'
import { useSession } from '../../model/lesson-session.store'
import { TaskSequence } from '../tasks/TaskSequence'

interface SummaryStepProps {
  lesson: PublicLesson
  onRestart: () => void
}

export function SummaryStep({ lesson, onRestart }: SummaryStepProps) {
  const session = useSession(lesson.id)
  const words = useMemo(() => lessonWords(lesson), [lesson])
  // Fixed at the start: the list must not shrink while the user corrects mistakes.
  const [retryTasks, setRetryTasks] = useState<PublicTask[] | null>(null)
  const { score, mistakes } = lessonResult(lesson, session)
  const { data: lessons = [] } = useQuery(lessonQueries.list())
  const next = nextLesson(lessons, useBestPercents())
  const hasNext = score.passed && next !== undefined && next.id !== lesson.id

  if (retryTasks) {
    return (
      <>
        <h1 className="text-2xl">Робота над помилками</h1>
        <TaskSequence
          lesson={lesson}
          tasks={retryTasks}
          isRetry
          finishLabel="До підсумку"
          onFinish={() => setRetryTasks(null)}
        />
      </>
    )
  }

  const retryButton = mistakes.length > 0 && (
    <Button
      className="w-full"
      variant={score.passed ? 'ghost' : 'default'}
      onClick={() => setRetryTasks(mistakes)}
    >
      Попрацювати над помилками
    </Button>
  )
  const courseLink = (
    <Button
      asChild
      className="w-full"
      variant={score.passed && !hasNext ? 'default' : 'ghost'}
    >
      <Link to={paths.course(lesson.level)}>До карти курсу</Link>
    </Button>
  )

  return (
    <div className="flex flex-1 flex-col gap-8">
      <header className="grid gap-4">
        <h1 className="grid gap-1">
          <span className="text-4xl tabular-nums">{score.percent}%</span>
          <span className="text-2xl">
            {score.passed ? 'Урок пройдено' : 'Ще трохи'}
          </span>
        </h1>
        <Progress value={score.percent} aria-hidden />
        <p>
          Правильно {score.correct} з {score.total}.{' '}
          {!score.passed &&
            `Щоб пройти урок, треба ${PASS_PERCENT}%: виправ помилки, і результат зміниться.`}
        </p>
      </header>

      {mistakes.length > 0 && (
        <section className="grid gap-3">
          <h2 className="text-lg">
            {plural(mistakes.length, 'помилка', 'помилки', 'помилок')}
          </h2>
          <ul className="grid gap-2">
            {mistakes.map((task) => (
              <li
                key={task.taskId}
                className="grid gap-0.5 rounded-lg border bg-card p-4"
              >
                <span>{taskText(task, words)}</span>
                <span className="text-sm text-muted-foreground">
                  {answerText(
                    task,
                    session.results[task.taskId].correctAnswer,
                    words,
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-auto grid gap-2">
        {score.passed ? (
          <>
            {hasNext && (
              <Button asChild className="w-full">
                <Link to={paths.lesson(next.id)}>
                  Наступний урок: {next.title}
                </Link>
              </Button>
            )}
            {courseLink}
            {retryButton}
          </>
        ) : (
          <>
            {retryButton}
            {courseLink}
          </>
        )}
        <Button variant="ghost" onClick={onRestart}>
          Пройти урок спочатку
        </Button>
      </div>
    </div>
  )
}
