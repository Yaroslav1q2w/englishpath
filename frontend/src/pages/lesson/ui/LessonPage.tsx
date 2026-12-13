import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { lessonQueries } from '@/entities/lesson'
import { ApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { MessageScreen } from '@/shared/ui/message-screen'
import { LessonPlayer } from './LessonPlayer'
import { LessonSkeleton } from './LessonSkeleton'

export function LessonPage() {
  const { lessonId = '', step } = useParams()
  const lesson = useQuery(lessonQueries.detail(lessonId))

  if (lesson.isPending) return <LessonSkeleton />
  if (lesson.isError) {
    const isNotFound =
      lesson.error instanceof ApiError && lesson.error.status === 404
    return isNotFound ? (
      <MessageScreen
        title="Такого уроку немає"
        action={
          <Button asChild>
            <Link to={paths.home}>До списку уроків</Link>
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
  return <LessonPlayer lesson={lesson.data} step={step} />
}
