import { type LessonStatus, lessonStatus } from '@englishpath/domain'

export function lessonAccess(
  ...args: Parameters<typeof lessonStatus>
): LessonStatus {
  const status = lessonStatus(...args)
  return status === 'locked' && areLessonsUnlocked() ? 'open' : status
}

function areLessonsUnlocked(): boolean {
  return import.meta.env.DEV && import.meta.env.VITE_UNLOCK_LESSONS === 'true'
}
