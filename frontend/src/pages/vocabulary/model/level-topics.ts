import {
  type KnownWords,
  type Level,
  type TopicSection,
  type TopicSummary,
  countKnown,
  topicStatus,
} from '@englishpath/domain'

export interface LevelTopic {
  id: string
  section: TopicSection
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
  return topics.flatMap(({ id, section, levels }) => {
    const current = levels.find((item) => item.level === level)
    if (!current) return []
    return [{ id, section, name: current.name, wordIds: current.wordIds }]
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
