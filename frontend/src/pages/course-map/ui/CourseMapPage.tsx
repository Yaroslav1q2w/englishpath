import { Level, nextLesson } from '@englishpath/domain'
import { useQuery } from '@tanstack/react-query'
import { Navigate, useParams } from 'react-router'
import {
  LevelTabs,
  UnknownLevel,
  getCourseLevel,
  parseLevel,
} from '@/entities/course'
import { lessonQueries } from '@/entities/lesson'
import { useBestPercents } from '@/entities/lesson-progress'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { Message } from '@/shared/ui/message'
import { LevelMap } from './LevelMap'
import { MapSkeleton } from './MapSkeleton'

const FIRST_LEVEL = Level.options[0]

export function CourseMapPage() {
  const params = useParams()
  const level = parseLevel(params.level)
  const lessons = useQuery(lessonQueries.list())
  const bestPercents = useBestPercents()

  if (params.level && !level) {
    return <UnknownLevel backTo={paths.course()} backLabel="До курсу" />
  }
  if (!level && lessons.isSuccess) {
    const next = nextLesson(lessons.data, bestPercents) ?? lessons.data.at(-1)
    return <Navigate to={paths.course(next?.level ?? FIRST_LEVEL)} replace />
  }

  return (
    <Container className="grid gap-10 py-8 sm:py-12 lg:gap-14">
      <title>{`${level ?? 'Курс'} · EnglishPath`}</title>
      <LevelTabs label="Рівні курсу" current={level} to={paths.course} />
      {lessons.isPending && <MapSkeleton />}
      {lessons.isError && (
        <Message
          title="Не вдалося завантажити уроки"
          text="Перевір інтернет і спробуй ще раз."
          action={
            <Button onClick={() => void lessons.refetch()}>
              Спробувати ще раз
            </Button>
          }
        />
      )}
      {level && lessons.isSuccess && (
        <LevelMap
          course={getCourseLevel(level)}
          lessons={lessons.data}
          bestPercents={bestPercents}
        />
      )}
    </Container>
  )
}
