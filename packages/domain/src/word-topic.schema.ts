import { z } from 'zod'
import { Level, Word, WordId } from './lesson.schema.js'

export const TopicWord = Word.omit({ audio: true, image: true }).extend({
  level: Level,
})
export type TopicWord = z.infer<typeof TopicWord>

export const TopicSection = z.enum(['topics', 'basics'])
export type TopicSection = z.infer<typeof TopicSection>

export const WordTopic = z
  .strictObject({
    id: WordId,
    section: TopicSection,
    position: z.int().positive(),
    names: z.partialRecord(Level, z.string().min(1)),
    words: z
      .array(TopicWord)
      .min(1)
      .refine(
        (words) => new Set(words.map(({ id }) => id)).size === words.length,
        'word ids must be unique',
      ),
  })
  .refine(
    ({ names, words }) =>
      Level.options.every(
        (level) =>
          level in names === words.some((word) => word.level === level),
      ),
    { path: ['names'], error: 'must match the levels of the words' },
  )
export type WordTopic = z.infer<typeof WordTopic>
