import { z } from 'zod'
import type { Exercise, Lesson, ReadingQuestion } from './lesson.schema.js'

export type Task = (ReadingQuestion & { type: 'reading_question' }) | Exercise

// Far above any real answer: the limits only stop oversized requests.
const AnswerText = z.string().max(500)
const AnswerId = z.string().max(100)

export const Answer = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('reading_question'), optionId: AnswerId }),
  z.strictObject({ type: z.literal('choose_translation'), optionId: AnswerId }),
  z.strictObject({
    type: z.literal('match_pairs'),
    // Word id -> id of the word whose translation the user picked for it.
    pairs: z.record(AnswerId, AnswerId),
  }),
  z.strictObject({ type: z.literal('fill_gap'), text: AnswerText }),
  z.strictObject({
    type: z.literal('build_sentence'),
    words: z.array(AnswerText).max(50),
  }),
])
export type Answer = z.infer<typeof Answer>

export interface LessonTask {
  taskId: string
  task: Task
}

// Question and exercise ids are unique only within their own list, hence the prefix.
export function lessonTasks(lesson: Lesson): LessonTask[] {
  return [
    ...lesson.reading.questions.map((question) => ({
      taskId: `reading:${question.id}`,
      task: { ...question, type: 'reading_question' as const },
    })),
    ...lesson.exercises.map((exercise) => ({
      taskId: `exercise:${exercise.id}`,
      task: exercise,
    })),
  ]
}
