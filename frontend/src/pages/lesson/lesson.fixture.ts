import type { Answer, PublicLesson, Word } from '@englishpath/domain'

function word(id: string, text: string, translation: string): Word {
  return {
    id,
    word: text,
    partOfSpeech: 'verb',
    translation,
    ipa: '/x/',
    example: { en: `Example: ${text}.`, uk: `Приклад: ${translation}.` },
  }
}

// 5 tasks, so 4 correct ones are exactly 80%.
export const lessonFixture: PublicLesson = {
  id: 'a2-u01-l01',
  level: 'A2',
  unit: 1,
  lesson: 1,
  title: 'Тестовий урок',
  intro: 'Про що урок.',
  studyTip: 'Як учити.',
  newWords: [
    word('cook-verb', 'cook', 'готувати'),
    word('relax-verb', 'relax', 'відпочивати'),
  ],
  reviewWords: [word('work-verb', 'work', 'працювати')],
  grammar: {
    topic: 'Present Simple',
    summary: 'Про звички.',
    usage: ['Звички.'],
    formation: [
      {
        label: 'Ствердження',
        pattern: 'I + дієслово',
        example: { en: 'I cook.', uk: 'Я готую.' },
      },
    ],
    examples: [{ en: 'I relax.', uk: 'Я відпочиваю.' }],
    commonMistakes: [],
  },
  reading: {
    title: 'My day',
    text: 'I [work](work-verb) at home.',
    questions: [
      {
        type: 'reading_question',
        taskId: 'reading:q1',
        question: 'Where do I work?',
        options: [
          { id: 'a', text: 'At home' },
          { id: 'b', text: 'In an office' },
        ],
      },
    ],
  },
  exercises: [
    {
      type: 'choose_translation',
      taskId: 'exercise:e1',
      wordId: 'cook-verb',
      options: [
        { id: 'a', text: 'готувати' },
        { id: 'b', text: 'їсти' },
      ],
    },
    {
      type: 'match_pairs',
      taskId: 'exercise:e2',
      wordIds: ['cook-verb', 'relax-verb', 'work-verb'],
    },
    {
      type: 'fill_gap',
      taskId: 'exercise:e3',
      sentence: 'She ___ dinner.',
      hint: 'cook',
    },
    {
      type: 'build_sentence',
      taskId: 'exercise:e4',
      uk: 'Я відпочиваю вдома.',
      words: ['relax', 'I', 'home', 'at'],
    },
  ],
}

export const correctAnswers: Record<string, Answer> = {
  'reading:q1': { type: 'reading_question', optionId: 'a' },
  'exercise:e1': { type: 'choose_translation', optionId: 'a' },
  'exercise:e2': {
    type: 'match_pairs',
    pairs: {
      'cook-verb': 'cook-verb',
      'relax-verb': 'relax-verb',
      'work-verb': 'work-verb',
    },
  },
  'exercise:e3': { type: 'fill_gap', text: 'cooks' },
  'exercise:e4': {
    type: 'build_sentence',
    words: ['I', 'relax', 'at', 'home'],
  },
}
