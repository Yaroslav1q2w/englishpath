import { z } from 'zod'
import { Level, Word, WordId } from './lesson.schema.js'

export const TopicWord = Word.omit({ audio: true, image: true }).extend({
  level: Level,
})
export type TopicWord = z.infer<typeof TopicWord>

export const TopicSection = z.enum(['topics', 'basics'])
export type TopicSection = z.infer<typeof TopicSection>

export const WordTopic = z.strictObject({
  id: WordId,
  name: z.string().min(1),
  section: TopicSection,
  words: z
    .array(TopicWord)
    .min(1)
    .refine(
      (words) => new Set(words.map(({ id }) => id)).size === words.length,
      'word ids must be unique',
    ),
})
export type WordTopic = z.infer<typeof WordTopic>
