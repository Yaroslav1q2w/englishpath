import { useMemo } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { lessonWords } from '../../model/answer-text'
import { TaskSequence } from '../tasks/TaskSequence'
import { ReadingText } from './ReadingText'

interface ReadingStepProps {
  lesson: PublicLesson
  onDone: () => void
}

export function ReadingStep({ lesson, onDone }: ReadingStepProps) {
  const words = useMemo(() => lessonWords(lesson), [lesson])

  return (
    <div className="grid gap-10">
      <article className="grid gap-4">
        <header className="grid gap-1">
          <h1 className="text-2xl" lang="en">
            {lesson.reading.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Натисни на підкреслене слово, щоб побачити переклад
          </p>
        </header>
        <ReadingText text={lesson.reading.text} words={words} />
      </article>
      <section aria-label="Питання до тексту" className="border-t pt-8">
        <TaskSequence
          lesson={lesson}
          tasks={lesson.reading.questions}
          finishLabel="До практики"
          onFinish={onDone}
        />
      </section>
    </div>
  )
}
