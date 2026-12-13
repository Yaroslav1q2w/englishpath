import type { PublicLesson } from '@englishpath/domain'
import { TaskSequence } from '../tasks/TaskSequence'

interface PracticeStepProps {
  lesson: PublicLesson
  onDone: () => void
}

export function PracticeStep({ lesson, onDone }: PracticeStepProps) {
  return (
    <>
      <h1 className="sr-only">Практика</h1>
      <TaskSequence
        lesson={lesson}
        tasks={lesson.exercises}
        finishLabel="До підсумку"
        onFinish={onDone}
      />
    </>
  )
}
