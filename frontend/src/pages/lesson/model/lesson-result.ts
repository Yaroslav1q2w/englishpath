import {
  type PublicLesson,
  type PublicTask,
  type Score,
  calculateScore,
} from '@englishpath/domain'
import type { LessonSession } from './lesson-session.store'
import { allTasks } from './lesson-steps'

export interface LessonResult {
  score: Score
  mistakes: PublicTask[]
}

export function lessonResult(
  lesson: PublicLesson,
  session: LessonSession,
): LessonResult {
  const tasks = allTasks(lesson)
  const mistakes = tasks.filter(
    (task) => !session.results[task.taskId]?.correct,
  )
  return {
    score: calculateScore(tasks.length - mistakes.length, tasks.length),
    mistakes,
  }
}
