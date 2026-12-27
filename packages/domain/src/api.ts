// Requests are strict. Responses drop unknown fields, so internal data can't leak.
import { z } from 'zod'
import {
  Example,
  Grammar,
  Lang,
  LessonId,
  Level,
  Option,
  Section,
  Word,
  WordId,
} from './lesson.schema.js'
import { Answer } from './task.js'
import { TopicWord } from './word-topic.schema.js'

// Any string: an unknown lesson is 404, not a validation error.
export const LessonIdParam = z.string().max(50)

export const LessonSummary = z.object({
  id: LessonId,
  level: Level,
  unit: z.int(),
  lesson: z.int(),
  title: z.string(),
  intro: z.string(),
  minutes: z.int(),
  wordCount: z.int(),
  exerciseCount: z.int(),
})
export type LessonSummary = z.infer<typeof LessonSummary>

const ItemId = z.string()
const setFields = {
  id: z.string(),
  section: Section,
  title: z.string(),
  instruction: z.string(),
}

export const PublicExerciseSet = z.discriminatedUnion('type', [
  z.object({
    ...setFields,
    type: z.literal('choose'),
    promptLang: Lang,
    optionsLang: Lang,
    items: z.array(
      z.object({ id: ItemId, prompt: z.string(), options: z.array(Option) }),
    ),
  }),
  z.object({
    ...setFields,
    type: z.literal('true_false'),
    items: z.array(z.object({ id: ItemId, statement: z.string() })),
  }),
  z.object({
    ...setFields,
    type: z.literal('match'),
    rights: z.array(z.string()),
    items: z.array(z.object({ id: ItemId, left: z.string() })),
  }),
  z.object({
    ...setFields,
    type: z.literal('fill_gap'),
    bank: z.array(z.string()),
    items: z.array(
      z.object({
        id: ItemId,
        sentence: z.string(),
        hint: z.string().nullish(),
      }),
    ),
  }),
  z.object({
    ...setFields,
    type: z.literal('write_sentence'),
    promptLang: Lang,
    prefill: z.boolean(),
    items: z.array(
      z.object({ id: ItemId, prompt: z.string(), cue: z.string().nullish() }),
    ),
  }),
  z.object({
    ...setFields,
    type: z.literal('build_sentence'),
    items: z.array(
      z.object({ id: ItemId, uk: z.string(), words: z.array(z.string()) }),
    ),
  }),
  z.object({
    ...setFields,
    type: z.literal('order'),
    items: z.array(z.object({ id: ItemId, lines: z.array(z.string()) })),
  }),
  z.object({
    ...setFields,
    type: z.literal('categorize'),
    groups: z.array(z.object({ id: z.string(), title: z.string() })),
    items: z.array(z.object({ id: ItemId, text: z.string() })),
  }),
  z.object({
    ...setFields,
    type: z.literal('personal'),
    items: z.array(
      z.object({
        id: ItemId,
        prompt: z.string(),
        starter: z.string().nullish(),
      }),
    ),
  }),
])
export type PublicExerciseSet = z.infer<typeof PublicExerciseSet>
export type PublicSetOf<T extends PublicExerciseSet['type']> = Extract<
  PublicExerciseSet,
  { type: T }
>
export type PublicItem = PublicExerciseSet['items'][number]

export const PublicLesson = z.object({
  id: LessonId,
  level: Level,
  unit: z.int(),
  lesson: z.int(),
  title: z.string(),
  intro: z.string(),
  minutes: z.int(),
  goals: z.array(z.string()),
  studyTip: z.string(),
  warmUp: z.object({ questions: z.array(Example) }).nullable(),
  newWords: z.array(Word),
  reviewWords: z.array(Word),
  grammar: Grammar,
  reading: z.object({ title: z.string(), text: z.string() }),
  dialogue: z
    .object({
      title: z.string(),
      situation: z.string(),
      lines: z.array(
        z.object({ speaker: z.string(), text: z.string(), uk: z.string() }),
      ),
      phrases: z.array(Example),
    })
    .nullable(),
  exercises: z.array(PublicExerciseSet),
})
export type PublicLesson = z.infer<typeof PublicLesson>

export const MAX_ANSWERS_PER_CHECK = 100

export const CheckAnswersRequest = z.strictObject({
  answers: z
    .array(
      z.strictObject({
        setId: z.string().max(50),
        itemId: z.string().max(10),
        answer: Answer,
      }),
    )
    .min(1)
    .max(MAX_ANSWERS_PER_CHECK),
})
export type CheckAnswersRequest = z.infer<typeof CheckAnswersRequest>

export const ItemResult = z.object({
  setId: z.string(),
  itemId: z.string(),
  correct: z.boolean(),
  correctAnswer: Answer,
  explanation: z.string().nullable(),
})
export type ItemResult = z.infer<typeof ItemResult>

export const CheckAnswersResult = z.object({ results: z.array(ItemResult) })
export type CheckAnswersResult = z.infer<typeof CheckAnswersResult>

// Any string: an unknown topic is 404, not a validation error.
export const TopicIdParam = z.string().max(50)

export const TopicSummary = z.object({
  id: WordId,
  levels: z.array(
    z.object({
      level: Level,
      name: z.string(),
      position: z.int().positive(),
      wordIds: z.array(WordId),
    }),
  ),
})
export type TopicSummary = z.infer<typeof TopicSummary>

export const TopicLevel = z.object({
  level: Level,
  name: z.string(),
  words: z.array(TopicWord),
})
export type TopicLevel = z.infer<typeof TopicLevel>

export const PublicTopic = z.object({
  id: WordId,
  levels: z.array(TopicLevel),
})
export type PublicTopic = z.infer<typeof PublicTopic>

export const ERROR_CODES = {
  lessonNotFound: 'LESSON_NOT_FOUND',
  taskNotFound: 'TASK_NOT_FOUND',
  answerTypeMismatch: 'ANSWER_TYPE_MISMATCH',
  topicNotFound: 'TOPIC_NOT_FOUND',
} as const
