import {
  type Answer,
  type CheckAnswerRequest,
  CheckAnswerResult,
} from '@englishpath/domain'
import { useMutation } from '@tanstack/react-query'
import { request } from '@/shared/api'

export function useCheckAnswer(lessonId: string, taskId: string) {
  return useMutation({
    mutationFn: (answer: Answer) => {
      const body: CheckAnswerRequest = { taskId, answer }
      return request(
        `/lessons/${encodeURIComponent(lessonId)}/answers`,
        CheckAnswerResult,
        { method: 'POST', body },
      )
    },
  })
}
