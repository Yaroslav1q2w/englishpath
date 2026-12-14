import { Level, type TopicWord } from '@englishpath/domain'

export interface LevelWords {
  level: Level
  words: TopicWord[]
}

export function groupByLevel(words: readonly TopicWord[]): LevelWords[] {
  return Level.options
    .map((level) => ({
      level,
      words: words.filter((word) => word.level === level),
    }))
    .filter((group) => group.words.length > 0)
}
