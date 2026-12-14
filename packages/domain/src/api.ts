// Requests are strict. Responses drop unknown fields, so internal data can't leak.
import { z } from 'zod'
import {
  Grammar,
  LessonId,
  Level,
  Option,
  Word,
  WordId,
} from './lesson.schema.js'
import { Answer } from './task.js'
import { TopicSection, TopicWord } from './word-topic.schema.js'

// Any string: an unknown lesson is 404, not a validation error.
export const LessonIdParam = z.string().max(50)

export const LessonSummary = z.object({
  id: LessonId,
  level: Level,
  unit: z.int(),
  lesson: z.int(),
  title: z.string(),
  intro: z.string(),
  wordCount: z.int(),
  taskCount: z.int(),
})
export type LessonSummary = z.infer<typeof LessonSummary>

export const PublicReadingQuestion = z.object({
  type: z.literal('reading_question'),
  taskId: z.string(),
  question: z.string(),
  options: z.array(Option),
})
export type PublicReadingQuestion = z.infer<typeof PublicReadingQuestion>

export const PublicExercise = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('choose_translation'),
    taskId: z.string(),
    wordId: WordId,
    options: z.array(Option),
  }),
  z.object({
    type: z.literal('match_pairs'),
    taskId: z.string(),
    wordIds: z.array(WordId),
  }),
  z.object({
    type: z.literal('fill_gap'),
    taskId: z.string(),
    sentence: z.string(),
    hint: z.string().nullish(),
  }),
  z.object({
    type: z.literal('build_sentence'),
    taskId: z.string(),
    uk: z.string(),
    words: z.array(z.string()),
  }),
])
export type PublicExercise = z.infer<typeof PublicExercise>

export type PublicTask = PublicReadingQuestion | PublicExercise

export const PublicLesson = z.object({
  id: LessonId,
  level: Level,
  unit: z.int(),
  lesson: z.int(),
  title: z.string(),
  intro: z.string(),
  studyTip: z.string(),
  newWords: z.array(Word),
  reviewWords: z.array(Word),
  grammar: Grammar,
  reading: z.object({
    title: z.string(),
    text: z.string(),
    questions: z.array(PublicReadingQuestion),
  }),
  exercises: z.array(PublicExercise),
})
export type PublicLesson = z.infer<typeof PublicLesson>

export const CheckAnswerRequest = z.strictObject({
  taskId: z.string().max(100),
  answer: Answer,
})
export type CheckAnswerRequest = z.infer<typeof CheckAnswerRequest>

export const CheckAnswerResult = z.object({
  correct: z.boolean(),
  correctAnswer: Answer,
})
export type CheckAnswerResult = z.infer<typeof CheckAnswerResult>

// Any string: an unknown topic is 404, not a validation error.
export const TopicIdParam = z.string().max(50)

export const TopicSummary = z.object({
  id: WordId,
  section: TopicSection,
  levels: z.array(
    z.object({
      level: Level,
      name: z.string(),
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
