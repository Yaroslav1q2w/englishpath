import { useMemo, useState } from 'react'
import type { PublicLesson, PublicTask } from '@englishpath/domain'
import { lessonWords } from '../../model/answer-text'
import { type TaskResult, useSession } from '../../model/lesson-session.store'
import { submitResult } from '../../model/submit-result'
import { StepCounter } from '../StepCounter'
import { TaskCard } from './TaskCard'

interface TaskSequenceProps {
  lesson: PublicLesson
  tasks: PublicTask[]
  isRetry?: boolean
  finishLabel: string
  onFinish: () => void
}

export function TaskSequence({
  lesson,
  tasks,
  isRetry = false,
  finishLabel,
  onFinish,
}: TaskSequenceProps) {
  const { results } = useSession(lesson.id)
  const words = useMemo(() => lessonWords(lesson), [lesson])
  const [index, setIndex] = useState(() => {
    const firstNew = tasks.findIndex(({ taskId }) => !(taskId in results))
    return isRetry || firstNew === -1 ? 0 : firstNew
  })
  const [hasMoved, setHasMoved] = useState(false)
  const [isRechecked, setIsRechecked] = useState(false)

  const task = tasks[index]
  const isLast = index === tasks.length - 1
  const isResultHidden = isRetry && !isRechecked

  function handleChecked(result: TaskResult) {
    submitResult(lesson, task.taskId, result)
    setIsRechecked(true)
  }

  function handleNext() {
    if (isLast) {
      onFinish()
      return
    }
    setIndex(index + 1)
    setHasMoved(true)
    setIsRechecked(false)
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <StepCounter label="Завдання" current={index + 1} total={tasks.length} />
      <TaskCard
        key={task.taskId}
        lessonId={lesson.id}
        task={task}
        words={words}
        result={isResultHidden ? undefined : results[task.taskId]}
        nextLabel={isLast ? finishLabel : 'Далі'}
        takesFocus={hasMoved}
        onChecked={handleChecked}
        onNext={handleNext}
      />
    </div>
  )
}
