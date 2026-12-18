import { join } from 'node:path'
import { Level, WordId, type WordTopic } from '@englishpath/domain'
import { z } from 'zod'
import { CONTENT_DIR } from '../content/lesson-files.js'

export const TOPIC_ORDER_FILE = join(CONTENT_DIR, 'words', 'topic-order.json')

export const TopicOrder = z.partialRecord(Level, z.array(WordId).min(1))
export type TopicOrder = z.infer<typeof TopicOrder>

export function checkTopicOrder(
  topics: WordTopic[],
  order: TopicOrder,
): string[] {
  const errors: string[] = []
  for (const level of Level.options) {
    const onLevel = new Set(
      topics.filter(({ names }) => level in names).map(({ id }) => id),
    )
    const listed = new Set<string>()
    const report = (error: string) => errors.push(`${level} order: ${error}`)

    for (const id of order[level] ?? []) {
      if (listed.has(id)) report(`topic "${id}" is listed twice`)
      else if (!onLevel.has(id)) report(`topic "${id}" is not on this level`)
      listed.add(id)
    }
    for (const id of onLevel) {
      if (!listed.has(id)) report(`topic "${id}" is missing`)
    }
  }
  return errors
}

export function positionOf(
  order: TopicOrder,
  level: Level,
  topicId: string,
): number {
  return (order[level] ?? []).indexOf(topicId) + 1
}
