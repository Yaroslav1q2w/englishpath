import {
  type KnownWords,
  type Level,
  type TopicSummary,
  countKnown,
  nextTopic,
  topicStatus,
} from '@englishpath/domain'

export interface LevelTopic {
  id: string
  name: string
  wordIds: string[]
}

export interface LevelProgress {
  topics: number
  passedTopics: number
  words: number
  knownWords: number
}

export function topicsOfLevel(
  topics: readonly TopicSummary[],
  level: Level,
): LevelTopic[] {
  return topics.flatMap(({ id, levels }) => {
    const current = levels.find((item) => item.level === level)
    if (!current) return []
    return [{ id, name: current.name, wordIds: current.wordIds }]
  })
}

export function levelProgress(
  topics: readonly LevelTopic[],
  known: KnownWords,
): LevelProgress {
  const wordIds = topics.flatMap((topic) => topic.wordIds)
  return {
    topics: topics.length,
    passedTopics: topics.filter(
      (topic) => topicStatus(topic.wordIds, known) === 'passed',
    ).length,
    words: wordIds.length,
    knownWords: countKnown(wordIds, known),
  }
}

export function currentTopic(
  topics: readonly LevelTopic[],
  known: KnownWords,
): LevelTopic | undefined {
  const isStarted = topics.some(({ wordIds }) => countKnown(wordIds, known) > 0)
  return isStarted ? nextTopic(topics, known) : undefined
}
