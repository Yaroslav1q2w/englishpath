import {
  Answer,
  type CheckAnswersRequest,
  type ItemResult,
} from '@englishpath/domain'
import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mergePersisted } from '@/shared/lib/merge-persisted'

const SavedResult = z.object({
  answer: Answer,
  correct: z.boolean(),
  correctAnswer: Answer,
  explanation: z.string().nullable(),
})
export type SavedResult = z.infer<typeof SavedResult>

// Item id -> result of its last check.
export type SetResults = Record<string, SavedResult>

const LessonSession = z.object({
  visited: z.array(z.string()),
  results: z.record(z.string(), z.record(z.string(), SavedResult)),
})
export type LessonSession = z.infer<typeof LessonSession>

const SavedSessions = z.object({
  sessions: z.record(z.string(), LessonSession),
})
type LessonSessionState = z.infer<typeof SavedSessions>

export const EMPTY_SESSION: LessonSession = {
  visited: [],
  results: {},
}

export const useLessonSessionStore = create<LessonSessionState>()(
  persist((): LessonSessionState => ({ sessions: {} }), {
    name: 'englishpath:lesson-session',
    version: 2,
    // Sessions of the step-by-step lesson don't fit the new format: start over.
    migrate: () => ({ sessions: {} }),
    merge: mergePersisted(SavedSessions),
  }),
)

export function useSession(lessonId: string): LessonSession {
  return useLessonSessionStore(
    (state) => state.sessions[lessonId] ?? EMPTY_SESSION,
  )
}

export function getSession(lessonId: string): LessonSession {
  return useLessonSessionStore.getState().sessions[lessonId] ?? EMPTY_SESSION
}

export function markVisited(lessonId: string, pageId: string): void {
  update(lessonId, (session) =>
    session.visited.includes(pageId)
      ? session
      : { ...session, visited: [...session.visited, pageId] },
  )
}

export function saveResults(
  lessonId: string,
  answers: CheckAnswersRequest['answers'],
  results: ItemResult[],
): void {
  const answerOf = new Map(
    answers.map(({ setId, itemId, answer }) => [`${setId}/${itemId}`, answer]),
  )
  update(lessonId, (session) => {
    const next = { ...session.results }
    for (const { setId, itemId, ...checked } of results) {
      const answer = answerOf.get(`${setId}/${itemId}`)
      if (answer) {
        next[setId] = { ...next[setId], [itemId]: { answer, ...checked } }
      }
    }
    return { ...session, results: next }
  })
}

export function clearItems(
  lessonId: string,
  setId: string,
  itemIds: readonly string[],
): void {
  update(lessonId, (session) => {
    const kept = Object.entries(session.results[setId] ?? {}).filter(
      ([itemId]) => !itemIds.includes(itemId),
    )
    return {
      ...session,
      results: { ...session.results, [setId]: Object.fromEntries(kept) },
    }
  })
}

export function clearSets(lessonId: string, setIds: readonly string[]): void {
  update(lessonId, (session) => ({
    ...session,
    results: Object.fromEntries(
      Object.entries(session.results).filter(([id]) => !setIds.includes(id)),
    ),
  }))
}

function update(
  lessonId: string,
  change: (session: LessonSession) => LessonSession,
): void {
  useLessonSessionStore.setState((state) => ({
    sessions: {
      ...state.sessions,
      [lessonId]: change(state.sessions[lessonId] ?? EMPTY_SESSION),
    },
  }))
}
