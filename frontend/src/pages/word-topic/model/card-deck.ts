import type { KnownWords, TopicWord } from '@englishpath/domain'
import { shuffle } from '@/shared/lib/shuffle'

export const ROUND_SIZE = 10

export interface CardDeck {
  words: TopicWord[]
  start: number
  round: number
}

export function dealFirstRound(
  words: readonly TopicWord[],
  known: KnownWords = new Set(),
): CardDeck {
  const unknownFirst = [
    ...shuffle(words.filter(({ id }) => !known.has(id))),
    ...shuffle(words.filter(({ id }) => known.has(id))),
  ]
  return { words: unknownFirst, start: 0, round: 1 }
}

export function dealNextRound(deck: CardDeck): CardDeck {
  const round = deck.round + 1
  return wordsLeft(deck) > 0
    ? { ...deck, start: deck.start + ROUND_SIZE, round }
    : { ...dealFirstRound(deck.words), round }
}

export function roundWords({ words, start }: CardDeck): TopicWord[] {
  return words.slice(start, start + ROUND_SIZE)
}

export function wordsLeft({ words, start }: CardDeck): number {
  return Math.max(0, words.length - start - ROUND_SIZE)
}
