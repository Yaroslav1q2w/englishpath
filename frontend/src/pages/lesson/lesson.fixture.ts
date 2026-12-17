import type { Answer, PublicLesson, Word } from '@englishpath/domain'
import { firstLesson } from '@/test/course.fixture'

function word(id: string, text: string, translation: string): Word {
  return {
    id,
    word: text,
    partOfSpeech: 'verb',
    translation,
    ipa: `/${text}/`,
    example: { en: `I ${text}.`, uk: `Я ${translation}.` },
  }
}

const setFields = (id: string, title: string) => ({
  id,
  section: id.split('-')[0] as PublicLesson['exercises'][number]['section'],
  title,
  instruction: `Інструкція до «${title}».`,
})

export const lessonFixture: PublicLesson = {
  id: firstLesson.id,
  level: 'A2',
  unit: 1,
  lesson: 1,
  title: firstLesson.title,
  intro: 'Про звички.',
  minutes: 80,
  goals: ['Розповісти про свій тиждень.'],
  studyTip: 'Складай речення про себе.',
  warmUp: {
    questions: [{ en: 'When do you get up?', uk: 'Коли ти встаєш?' }],
  },
  newWords: [word('cook-verb', 'cook', 'готувати')],
  reviewWords: [],
  grammar: {
    topic: 'Present Simple',
    summary: 'Час для звичок.',
    points: [
      {
        title: 'Ствердження',
        explanation: ['Після he / she / it додаємо **-s**.'],
        tables: [
          {
            caption: 'Форми',
            head: ['Хто', 'Приклад'],
            rows: [
              ['I / you', 'I **cook**.'],
              ['he / she', 'He cook**s**.'],
            ],
          },
        ],
        examples: [{ en: 'He cook**s** every day.', uk: 'Він готує щодня.' }],
        notes: [{ kind: 'ukrainian', text: 'В українській -s немає.' }],
      },
      {
        title: 'Заперечення',
        explanation: ["Перед дієсловом ставимо **don't** або **doesn't**."],
        tables: [],
        examples: [],
        notes: [],
      },
    ],
    cheatSheet: {
      head: ['Форма', 'Приклад'],
      rows: [
        ['Ствердження', 'He cook**s**.'],
        ['Заперечення', "He **doesn't** cook."],
      ],
    },
    commonMistakes: [
      { wrong: 'He cook.', right: 'He cook**s**.', note: 'Після he — -s.' },
    ],
    tip: 'Хто діє — he? Тоді -s.',
  },
  reading: { title: 'My week', text: 'I [cook](cook-verb) every day.' },
  dialogue: {
    title: 'At work',
    situation: 'Двоє колег говорять про тиждень.',
    lines: [
      { speaker: 'Ann', text: 'Are you busy?', uk: 'Ти зайнятий?' },
      {
        speaker: 'Ben',
        text: 'Yes, I [cook](cook-verb) today.',
        uk: 'Так, сьогодні я готую.',
      },
    ],
    phrases: [],
  },
  exercises: [
    {
      ...setFields('review-1', 'Пам’ятаєш урок 1?'),
      type: 'fill_gap',
      bank: [],
      items: [{ id: '1', sentence: 'I ___ cook.', hint: 'зазвичай' }],
    },
    {
      ...setFields('words-1', 'Вибери переклад'),
      type: 'choose',
      promptLang: 'en',
      optionsLang: 'uk',
      items: [
        {
          id: '1',
          prompt: 'cook',
          options: [
            { id: 'a', text: 'готувати' },
            { id: 'b', text: 'прибирати' },
          ],
        },
        {
          id: '2',
          prompt: 'relax',
          options: [
            { id: 'a', text: 'працювати' },
            { id: 'b', text: 'відпочивати' },
          ],
        },
      ],
    },
    {
      ...setFields('grammar-1', 'Встав форму'),
      type: 'fill_gap',
      bank: [],
      items: [{ id: '1', sentence: 'She ___ every day.', hint: 'cook' }],
    },
    {
      ...setFields('listening-1', 'Послухай: про що розмова?'),
      type: 'true_false',
      items: [{ id: '1', statement: 'Ben cooks today.' }],
    },
    {
      ...setFields('practice-1', 'Про себе'),
      type: 'personal',
      items: [
        {
          id: '1',
          prompt: 'Що ти зазвичай робиш увечері?',
          starter: 'In the evening I usually …',
        },
      ],
    },
    {
      ...setFields('test-1', 'Тест'),
      type: 'true_false',
      items: ['A', 'B', 'C', 'D', 'E'].map((letter, index) => ({
        id: String(index + 1),
        statement: `Statement ${letter}.`,
      })),
    },
  ],
}

// "setId/itemId" -> the right answer, as the API would check it.
export const correctAnswers: Record<string, Answer> = {
  'words-1/1': { type: 'choose', optionId: 'a' },
  'words-1/2': { type: 'choose', optionId: 'b' },
  'grammar-1/1': { type: 'fill_gap', text: 'cooks' },
  'review-1/1': { type: 'fill_gap', text: 'usually' },
  'listening-1/1': { type: 'true_false', value: true },
  'practice-1/1': { type: 'personal', text: 'In the evening I usually read.' },
  ...Object.fromEntries(
    [1, 2, 3, 4, 5].map((id) => [
      `test-1/${id}`,
      { type: 'true_false', value: true },
    ]),
  ),
}

export function explanationOf(key: string): string {
  return `Пояснення до ${key}.`
}
