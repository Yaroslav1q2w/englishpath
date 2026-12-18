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
  levels: [
    {
      level: 'A1',
      name: 'Їжа і напої',
      words: [
        topicWord('apple', 'A1', 'яблуко'),
        topicWord('bread', 'A1', 'хліб'),
      ],
    },
    {
      level: 'A2',
      name: 'Готуємо і замовляємо',
      words: [
        {
          ...topicWord('garlic', 'A2', 'часник'),
          note: 'Незлічуване: some garlic.',
        },
      ],
    },
  ],
}

export const homeSummary: TopicSummary = {
  id: 'home',
  levels: [
    { level: 'A1', name: 'Мій дім', position: 1, wordIds: ['bed-noun'] },
  ],
}

export const foodSummary: TopicSummary = {
  id: 'food',
  levels: [
    {
      level: 'A1',
      name: 'Їжа і напої',
      position: 2,
      wordIds: ['apple-noun', 'bread-noun'],
    },
    {
      level: 'A2',
      name: 'Готуємо і замовляємо',
      position: 1,
      wordIds: ['garlic-noun'],
    },
  ],
}

export const numbersSummary: TopicSummary = {
  id: 'numbers',
  levels: [
    {
      level: 'A1',
      name: 'Числа',
      position: 3,
      wordIds: ['seven-num', 'ten-num', 'two-num'],
    },
  ],
}
