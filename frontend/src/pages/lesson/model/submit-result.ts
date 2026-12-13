import type { PublicLesson } from '@englishpath/domain'
import { recordLessonResult } from '@/entities/lesson-progress'
import { lessonResult } from './lesson-result'
import { type TaskResult, getSession, saveResult } from './lesson-session.store'
import { allTasks, isEveryTaskChecked } from './lesson-steps'

export function submitResult(
  lesson: PublicLesson,
  taskId: string,
  result: TaskResult,
): void {
  saveResult(lesson.id, taskId, result)

  const session = getSession(lesson.id)
  if (isEveryTaskChecked(allTasks(lesson), session)) {
    recordLessonResult(lesson.id, lessonResult(lesson, session).score.percent)
  }
}
