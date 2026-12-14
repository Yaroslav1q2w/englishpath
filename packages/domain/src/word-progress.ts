export type KnownWords = ReadonlySet<string>

export type TopicStatus = 'new' | 'started' | 'passed'

export function countKnown(
  wordIds: readonly string[],
  known: KnownWords,
): number {
  return wordIds.filter((id) => known.has(id)).length
}

export function topicStatus(
  wordIds: readonly string[],
  known: KnownWords,
): TopicStatus {
  const count = countKnown(wordIds, known)
  if (count === 0) return 'new'
  return count === wordIds.length ? 'passed' : 'started'
}

export function nextTopic<T extends { wordIds: readonly string[] }>(
  topics: readonly T[],
  known: KnownWords,
): T | undefined {
  const unfinished = topics.filter(
    ({ wordIds }) => topicStatus(wordIds, known) !== 'passed',
  )
  // A Set keeps the order of insertion, so the last word is the latest one.
  for (const wordId of [...known].reverse()) {
    const topic = unfinished.find(({ wordIds }) => wordIds.includes(wordId))
    if (topic) return topic
  }
  return unfinished[0]
}
