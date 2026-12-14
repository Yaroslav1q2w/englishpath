import { topicWord } from '@/test/topic.fixture'
import {
  ROUND_SIZE,
  dealFirstRound,
  dealNextRound,
  roundWords,
  wordsLeft,
} from './card-deck'

const words = Array.from({ length: 13 }, (_, index) =>
  topicWord(`word${index}`, 'A1', `слово${index}`),
)

describe('card deck', () => {
  it('deals ten words for a round', () => {
    expect(roundWords(dealFirstRound(words))).toHaveLength(ROUND_SIZE)
  })

  it('does not repeat words until the deck is over', () => {
    const first = dealFirstRound(words)
    const second = dealNextRound(first)

    const dealt = [...roundWords(first), ...roundWords(second)]
    expect(new Set(dealt)).toEqual(new Set(words))
    expect(dealt).toHaveLength(words.length)
  })

  it('tells how many words are left after the round', () => {
    const first = dealFirstRound(words)

    expect(wordsLeft(first)).toBe(3)
    expect(wordsLeft(dealNextRound(first))).toBe(0)
  })

  it('starts over when the deck is over', () => {
    const third = dealNextRound(dealNextRound(dealFirstRound(words)))

    expect(roundWords(third)).toHaveLength(ROUND_SIZE)
  })
})
