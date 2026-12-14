import {
  type BestPercentByLesson,
  type LessonSummary,
  PASS_PERCENT,
  nextLesson,
} from '@englishpath/domain'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { MessageScreen } from '@/shared/ui/message-screen'

interface LockedLessonProps {
  lessons: LessonSummary[]
  bestPercents: BestPercentByLesson
}

export function LockedLesson({ lessons, bestPercents }: LockedLessonProps) {
  const next = nextLesson(lessons, bestPercents)

  return (
    <MessageScreen
      title="Цей урок ще закрито"
      text={`Він відкриється, коли пройдеш попередній на ${PASS_PERCENT}% або більше.`}
      action={
        <Button asChild>
          {next ? (
            <Link to={paths.lesson(next.id)}>Відкрити «{next.title}»</Link>
          ) : (
            <Link to={paths.course()}>До курсу</Link>
          )}
        </Button>
      }
    />
  )
}
