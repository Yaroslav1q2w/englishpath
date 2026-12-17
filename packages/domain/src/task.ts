import { z } from 'zod'
import type {
  ExerciseSet,
  ExerciseType,
  Lesson,
  Section,
} from './lesson.schema.js'

type SetOf<T extends ExerciseType> = Extract<ExerciseSet, { type: T }>

// One item of an exercise, tagged with the type of its exercise.
export type Task = {
  [T in ExerciseType]: SetOf<T>['items'][number] & { type: T }
}[ExerciseType]

// Far above any real answer: the limits only stop oversized requests.
const AnswerText = z.string().max(500)
const AnswerId = z.string().max(100)

export const Answer = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('choose'), optionId: AnswerId }),
  z.strictObject({ type: z.literal('true_false'), value: z.boolean() }),
  z.strictObject({ type: z.literal('match'), right: AnswerText }),
  z.strictObject({ type: z.literal('fill_gap'), text: AnswerText }),
  z.strictObject({ type: z.literal('write_sentence'), text: AnswerText }),
  z.strictObject({
    type: z.literal('build_sentence'),
    words: z.array(AnswerText).max(50),
  }),
  z.strictObject({
    type: z.literal('order'),
    lines: z.array(AnswerText).max(20),
  }),
  z.strictObject({ type: z.literal('categorize'), groupId: AnswerId }),
  z.strictObject({ type: z.literal('personal'), text: AnswerText }),
])
export type Answer = z.infer<typeof Answer>
export type AnswerOf<T extends ExerciseType> = Extract<Answer, { type: T }>

export interface LessonSet {
  id: string
  set: ExerciseSet
}

export interface LessonTask {
  setId: string
  itemId: string
  section: Section
  task: Task
}

// Ids come from positions, so authors don't write them: "grammar-2", item "3".
export function lessonSets(lesson: Pick<Lesson, 'exercises'>): LessonSet[] {
  const counts = new Map<Section, number>()
  return lesson.exercises.map((set) => {
    const number = (counts.get(set.section) ?? 0) + 1
    counts.set(set.section, number)
    return { id: `${set.section}-${number}`, set }
  })
}

export function lessonTasks(lesson: Pick<Lesson, 'exercises'>): LessonTask[] {
  return lessonSets(lesson).flatMap(({ id, set }) =>
    setTasks(set).map((task, index) => ({
      setId: id,
      itemId: itemId(index),
      section: set.section,
      task,
    })),
  )
}

export function setTasks(set: ExerciseSet): Task[] {
  const items: readonly object[] = set.items
  return items.map((item) => ({ ...item, type: set.type }) as Task)
}

export function itemId(index: number): string {
  return String(index + 1)
}
