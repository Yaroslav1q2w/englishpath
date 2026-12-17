// A small valid lesson with one exercise of every type. Tests break a copy of it.
export function lessonFixture(): Record<string, any> {
  return {
    id: 'a2-u01-l01',
    level: 'A2',
    unit: 1,
    lesson: 1,
    title: 'Мій тиждень',
    intro: 'Про звички.',
    minutes: 60,
    goals: ['Розповісти про свій тиждень.'],
    studyTip: 'Складай речення про себе.',
    warmUp: {
      questions: [{ en: 'When do you get up?', uk: 'Коли ти встаєш?' }],
    },
    newWords: [
      word('busy-adj', 'busy', 'adj', 'зайнятий'),
      word('cook-verb', 'cook', 'verb', 'готувати'),
      word('relax-verb', 'relax', 'verb', 'відпочивати'),
    ],
    grammar: {
      topic: 'Present Simple',
      summary: 'Звички.',
      points: [
        {
          title: 'Ствердження',
          explanation: ['Після he / she / it додаємо **-s**.'],
          tables: [
            {
              head: ['Хто', 'Приклад'],
              rows: [
                ['I / you', 'I **cook**.'],
                ['he / she', 'He cook**s**.'],
              ],
            },
          ],
          examples: [{ en: 'He cook**s**.', uk: 'Він готує.' }],
          notes: [{ kind: 'ukrainian', text: 'В українській -s немає.' }],
        },
      ],
      cheatSheet: {
        head: ['Ствердження', 'Заперечення'],
        rows: [['He cooks.', "He doesn't cook."]],
      },
    },
    reading: { title: 'My week', text: 'I am [busy](busy-adj).' },
    dialogue: {
      title: 'At work',
      situation: 'Двоє колег.',
      lines: [
        {
          speaker: 'Ann',
          text: 'Are you [busy](busy-adj)?',
          uk: 'Ти зайнята?',
        },
        { speaker: 'Ben', text: 'Yes, I am.', uk: 'Так.' },
        { speaker: 'Ann', text: 'Do you cook?', uk: 'Ти готуєш?' },
        { speaker: 'Ben', text: 'Sometimes.', uk: 'Іноді.' },
      ],
    },
    exercises: [
      {
        section: 'words',
        type: 'choose',
        title: 'Переклад',
        instruction: 'Вибери переклад.',
        optionsLang: 'uk',
        items: [
          {
            prompt: 'busy',
            options: [
              { id: 'a', text: 'вільний' },
              { id: 'b', text: 'зайнятий' },
            ],
            answer: 'b',
            explanation: 'busy — зайнятий.',
          },
        ],
      },
      {
        section: 'words',
        type: 'match',
        title: 'Пари',
        instruction: 'Поєднай.',
        items: [
          { left: 'busy', right: 'зайнятий' },
          { left: 'cook', right: 'готувати' },
          { left: 'relax', right: 'відпочивати' },
        ],
      },
      {
        section: 'words',
        type: 'categorize',
        title: 'Групи',
        instruction: 'Розклади.',
        groups: [
          { id: 'verb', title: 'Дієслово' },
          { id: 'adj', title: 'Прикметник' },
        ],
        items: [
          { text: 'cook', group: 'verb' },
          { text: 'busy', group: 'adj' },
        ],
      },
      {
        section: 'grammar',
        type: 'fill_gap',
        title: 'Пропуски',
        instruction: 'Встав.',
        bank: true,
        items: [
          {
            sentence: 'He ___ dinner.',
            hint: 'not / cook',
            accepted: ["doesn't cook"],
          },
        ],
      },
      {
        section: 'grammar',
        type: 'write_sentence',
        title: 'Помилки',
        instruction: 'Виправ.',
        promptLang: 'en',
        prefill: true,
        items: [{ prompt: 'She cook.', accepted: ['She cooks.'] }],
      },
      {
        section: 'reading',
        type: 'true_false',
        title: 'Правда чи ні',
        instruction: 'Обери.',
        items: [{ statement: 'She is busy.', answer: true }],
      },
      {
        section: 'dialogue',
        type: 'order',
        title: 'Діалог',
        instruction: 'Розстав.',
        items: [{ lines: ['Hi!', 'Hello!', 'How are you?'] }],
      },
      {
        section: 'practice',
        type: 'build_sentence',
        title: 'Речення',
        instruction: 'Склади.',
        items: [
          {
            uk: 'Я готую у вільний час.',
            answer: 'I cook in my free time',
            alternatives: ['In my free time I cook'],
          },
        ],
      },
      {
        section: 'test',
        type: 'choose',
        title: 'Тест',
        instruction: 'Вибери.',
        items: Array.from({ length: 8 }, (_, index) => ({
          prompt: `She ___ (${index}).`,
          options: [
            { id: 'a', text: 'cook' },
            { id: 'b', text: 'cooks' },
          ],
          answer: 'b',
        })),
      },
      {
        section: 'review',
        type: 'fill_gap',
        title: 'Повтори',
        instruction: 'Встав слово.',
        items: [
          { sentence: 'I ___ cook.', hint: 'зазвичай', accepted: ['usually'] },
        ],
      },
      {
        section: 'listening',
        type: 'true_false',
        title: 'Послухай',
        instruction: 'Послухай діалог.',
        items: [{ statement: 'Ben is busy.', answer: true }],
      },
      {
        section: 'practice',
        type: 'personal',
        title: 'Про себе',
        instruction: 'Напиши про себе.',
        items: [
          {
            prompt: 'Що ти робиш у вільний час?',
            starter: 'In my free time I …',
            sample: 'In my free time I cook.',
          },
        ],
      },
    ],
  }
}

function word(id: string, text: string, partOfSpeech: string, uk: string) {
  return {
    id,
    word: text,
    partOfSpeech,
    translation: uk,
    ipa: `/${text}/`,
    example: { en: `I ${text}.`, uk: `Я ${uk}.` },
  }
}
