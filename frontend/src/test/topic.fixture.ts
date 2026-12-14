import type { PublicTopic, TopicSummary, TopicWord } from '@englishpath/domain'

export function topicWord(
  word: string,
  level: TopicWord['level'],
  translation: string,
): TopicWord {
  return {
    id: `${word}-noun`,
    word,
    partOfSpeech: 'noun',
    level,
    translation,
    ipa: `/${word}/`,
    example: { en: `About ${word}.`, uk: `Про ${translation}.` },
  }
}

export const foodTopic: PublicTopic = {
  id: 'food',
  name: 'Їжа',
  words: [
    topicWord('apple', 'A1', 'яблуко'),
    topicWord('bread', 'A1', 'хліб'),
    topicWord('garlic', 'A2', 'часник'),
  ],
}

export const foodSummary: TopicSummary = {
  id: 'food',
  name: 'Їжа',
  section: 'topics',
  levels: [
    { level: 'A1', wordCount: 2, examples: ['apple', 'bread'] },
    { level: 'A2', wordCount: 1, examples: ['garlic'] },
  ],
}

export const numbersSummary: TopicSummary = {
  id: 'numbers',
  name: 'Числа',
  section: 'basics',
  levels: [{ level: 'A1', wordCount: 3, examples: ['seven', 'ten'] }],
}
