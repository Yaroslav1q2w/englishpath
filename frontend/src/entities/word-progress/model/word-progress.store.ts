import type { KnownWords } from '@englishpath/domain'
import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mergePersisted } from '@/shared/lib/merge-persisted'

const SavedWords = z.object({ knownWordIds: z.array(z.string()) })
type SavedWords = z.infer<typeof SavedWords>

interface WordProgressState extends SavedWords {
  recordAnswer: (wordId: string, isKnown: boolean) => void
}

export const useWordProgressStore = create<WordProgressState>()(
  persist(
    (set) => ({
      knownWordIds: [],
      recordAnswer: (wordId, isKnown) =>
        set((state) => {
          const others = state.knownWordIds.filter((id) => id !== wordId)
          return { knownWordIds: isKnown ? [...others, wordId] : others }
        }),
    }),
    {
      name: 'englishpath:word-progress',
      version: 1,
      partialize: ({ knownWordIds }) => ({ knownWordIds }),
      merge: mergePersisted(SavedWords),
    },
  ),
)

export function useKnownWords(): KnownWords {
  return new Set(useWordProgressStore((state) => state.knownWordIds))
}

export function recordWordAnswer(wordId: string, isKnown: boolean): void {
  useWordProgressStore.getState().recordAnswer(wordId, isKnown)
}
