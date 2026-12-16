import {
  type CheckAnswersRequest,
  CheckAnswersResult,
} from '@englishpath/domain'
import { useMutation } from '@tanstack/react-query'
import { request } from '@/shared/api'
import { saveResults } from '../model/lesson-session.store'

export function useCheckAnswers(lessonId: string) {
  return useMutation({
    mutationFn: (answers: CheckAnswersRequest['answers']) => {
      const body: CheckAnswersRequest = { answers }
      return request(
        `/lessons/${encodeURIComponent(lessonId)}/answers`,
        CheckAnswersResult,
        { method: 'POST', body },
      )
    },
    onSuccess: ({ results }, answers) => {
      saveResults(lessonId, answers, results)
    },
  })
}
