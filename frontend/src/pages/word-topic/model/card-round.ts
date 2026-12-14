import type { TopicWord } from '@englishpath/domain'

export interface CardRound {
  queue: TopicWord[]
  repeated: TopicWord[]
}

export function startRound(words: TopicWord[]): CardRound {
  return { queue: words, repeated: [] }
}

export function markKnown({ queue, repeated }: CardRound): CardRound {
  return { queue: queue.slice(1), repeated }
}

export function repeatLater({ queue, repeated }: CardRound): CardRound {
  const [current, ...rest] = queue
  return {
    queue: [...rest, current],
    repeated: repeated.includes(current) ? repeated : [...repeated, current],
  }
}
