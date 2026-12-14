import type { TopicWord } from '@englishpath/domain'

export interface LetterGroup {
  letter: string
  words: TopicWord[]
}

export function groupByLetter(words: readonly TopicWord[]): LetterGroup[] {
  const groups = new Map<string, TopicWord[]>()
  for (const word of words) {
    const letter = word.word[0].toUpperCase()
    groups.set(letter, [...(groups.get(letter) ?? []), word])
  }
  return [...groups].map(([letter, items]) => ({ letter, words: items }))
}
