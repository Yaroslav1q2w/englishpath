import { lessonStatus } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { ApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { MessageScreen } from '@/shared/ui/message-screen'
import { LessonPlayer } from './LessonPlayer'
import { LessonSkeleton } from './LessonSkeleton'
import { LockedLesson } from './LockedLesson'

export function LessonPage() {
  const { lessonId = '', step } = useParams()
  const lesson = useQuery(lessonQueries.detail(lessonId))
  const course = useQuery(lessonQueries.list())
  const bestPercents = useBestPercents()

  if (lesson.isPending || course.isPending) return <LessonSkeleton />
  if (lesson.isError) {
    const isNotFound =
      lesson.error instanceof ApiError && lesson.error.status === 404
    return isNotFound ? (
      <MessageScreen
        title="Такого уроку немає"
        action={
          <Button asChild>
            <Link to={paths.course()}>До курсу</Link>
          </Button>
        }
      />
    ) : (
      <MessageScreen
        title="Не вдалося завантажити урок"
        text="Перевір інтернет і спробуй ще раз."
        action={
          <Button onClick={() => void lesson.refetch()}>
            Спробувати ще раз
          </Button>
        }
      />
    )
  }
  // Without the course list we can't know the order, so the lesson stays open.
  if (
    course.data &&
    lessonStatus(course.data, lessonId, bestPercents) === 'locked'
  ) {
    return <LockedLesson lessons={course.data} bestPercents={bestPercents} />
  }
  return <LessonPlayer lesson={lesson.data} step={step} />
}
