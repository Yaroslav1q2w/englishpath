import { z } from 'zod'
import { Level, Word, WordId } from './lesson.schema.js'

const TopicWord = Word.omit({ audio: true, image: true }).extend({
  level: Level,
})

export const WordTopic = z.strictObject({
  id: WordId,
  name: z.string().min(1),
  words: z
    .array(TopicWord)
    .min(1)
    .refine(
      (words) => new Set(words.map(({ id }) => id)).size === words.length,
      'word ids must be unique',
    ),
})
export type WordTopic = z.infer<typeof WordTopic>
