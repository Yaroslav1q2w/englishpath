import type { Level, TopicSection, TopicSummary } from '@englishpath/domain'

export interface LevelTopic {
  id: string
  name: string
  section: TopicSection
  wordCount: number
  examples: string[]
}

export function topicsOfLevel(
  topics: readonly TopicSummary[],
  level: Level,
): LevelTopic[] {
  return topics.flatMap(({ id, name, section, levels }) => {
    const words = levels.find((item) => item.level === level)
    if (!words) return []
    const { wordCount, examples } = words
    return [{ id, name, section, wordCount, examples }]
  })
}

export function countWords(topics: readonly LevelTopic[]): number {
  return topics.reduce((total, { wordCount }) => total + wordCount, 0)
}
