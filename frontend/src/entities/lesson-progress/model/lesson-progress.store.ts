import type { BestPercentByLesson } from '@englishpath/domain'
import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mergePersisted } from '@/shared/lib/merge-persisted'

const SavedProgress = z.object({
  bestPercentByLesson: z.record(z.string(), z.number().min(0).max(100)),
})
type SavedProgress = z.infer<typeof SavedProgress>

interface LessonProgressState extends SavedProgress {
  recordResult: (lessonId: string, percent: number) => void
}

export const useLessonProgressStore = create<LessonProgressState>()(
  persist(
    (set) => ({
      bestPercentByLesson: {},
      recordResult: (lessonId, percent) =>
        set((state) => ({
          bestPercentByLesson: {
            ...state.bestPercentByLesson,
            [lessonId]: Math.max(
              percent,
              state.bestPercentByLesson[lessonId] ?? 0,
            ),
          },
        })),
    }),
    {
      name: 'englishpath:lesson-progress',
      version: 1,
      partialize: ({ bestPercentByLesson }) => ({ bestPercentByLesson }),
      merge: mergePersisted(SavedProgress),
    },
  ),
)

export function useBestPercents(): BestPercentByLesson {
  return useLessonProgressStore((state) => state.bestPercentByLesson)
}

export function recordLessonResult(lessonId: string, percent: number): void {
  useLessonProgressStore.getState().recordResult(lessonId, percent)
}
