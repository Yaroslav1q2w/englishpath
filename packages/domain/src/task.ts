import { z } from 'zod'
import type { Exercise, Lesson, ReadingQuestion } from './lesson.schema.js'

/** Something the user answers in a lesson: a reading question or an exercise. */
export type Task = (ReadingQuestion & { type: 'reading_question' }) | Exercise

/** A user's answer. `type` is the type of the task it belongs to. */
export const Answer = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('reading_question'), optionId: z.string() }),
  z.strictObject({
    type: z.literal('choose_translation'),
    optionId: z.string(),
  }),
  z.strictObject({
    type: z.literal('match_pairs'),
    /** Word id -> id of the word whose translation the user picked for it. */
    pairs: z.record(z.string(), z.string()),
  }),
  z.strictObject({ type: z.literal('fill_gap'), text: z.string() }),
  z.strictObject({
    type: z.literal('build_sentence'),
    /** Words in the order the user put them. */
    words: z.array(z.string()),
  }),
])
export type Answer = z.infer<typeof Answer>

/** Answers of one lesson by task id ('reading:q1', 'exercise:e1'). */
export type LessonAnswers = Partial<Record<string, Answer>>

export interface LessonTask {
  taskId: string
  task: Task
}

/**
 * All tasks of a lesson in the order the user meets them. Question and exercise ids
 * are unique only within their own list, so the task id has a prefix.
 */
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
