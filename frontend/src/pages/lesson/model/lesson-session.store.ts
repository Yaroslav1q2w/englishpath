import { Answer } from '@englishpath/domain'
import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mergePersisted } from '@/shared/lib/merge-persisted'

const TaskResult = z.object({
  answer: Answer,
  correct: z.boolean(),
  correctAnswer: Answer,
})
export type TaskResult = z.infer<typeof TaskResult>

const ViewedStep = z.enum(['intro', 'words', 'grammar'])
export type ViewedStep = z.infer<typeof ViewedStep>

const LessonSession = z.object({
  viewedSteps: z.array(ViewedStep),
  wordsSeen: z.int().min(0),
  results: z.record(z.string(), TaskResult),
})
export type LessonSession = z.infer<typeof LessonSession>

const SavedSessions = z.object({
  sessions: z.record(z.string(), LessonSession),
})

export const EMPTY_SESSION: LessonSession = {
  viewedSteps: [],
  wordsSeen: 0,
  results: {},
}

type LessonSessionState = z.infer<typeof SavedSessions>

export const useLessonSessionStore = create<LessonSessionState>()(
  persist((): LessonSessionState => ({ sessions: {} }), {
    name: 'englishpath:lesson-session',
    version: 1,
    merge: mergePersisted(SavedSessions),
  }),
)

export function getSession(lessonId: string): LessonSession {
  return useLessonSessionStore.getState().sessions[lessonId] ?? EMPTY_SESSION
}

export function useSession(lessonId: string): LessonSession {
  return useLessonSessionStore(
    (state) => state.sessions[lessonId] ?? EMPTY_SESSION,
  )
}

export function markStepViewed(lessonId: string, step: ViewedStep): void {
  update(lessonId, (session) =>
    session.viewedSteps.includes(step)
      ? session
      : { ...session, viewedSteps: [...session.viewedSteps, step] },
  )
}

export function markWordsSeen(lessonId: string, count: number): void {
  update(lessonId, (session) => ({
    ...session,
    wordsSeen: Math.max(session.wordsSeen, count),
  }))
}

export function saveResult(
  lessonId: string,
  taskId: string,
  result: TaskResult,
): void {
  update(lessonId, (session) => ({
    ...session,
    results: { ...session.results, [taskId]: result },
  }))
}

export function restartLesson(lessonId: string): void {
  update(lessonId, () => EMPTY_SESSION)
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
