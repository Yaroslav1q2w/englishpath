import { WordTopic } from './word-topic.schema.js'

const garlic = {
  id: 'garlic-noun',
  word: 'garlic',
  partOfSpeech: 'noun',
  level: 'A2',
  translation: 'часник',
  ipa: '/ˈɡɑː.lɪk/',
  example: { en: 'I like garlic.', uk: 'Я люблю часник.' },
}

const food = {
  id: 'food',
  section: 'topics',
  position: 3,
  names: { A2: 'Готуємо і замовляємо' },
  words: [garlic],
}

function isValid(words: object[]): boolean {
  return WordTopic.safeParse({ ...food, words }).success
}

describe('WordTopic', () => {
  it('accepts a topic with complete words', () => {
    expect(isValid([garlic])).toBe(true)
  })

  it.each(['topics', 'basics'])('accepts the section "%s"', (section) => {
    expect(WordTopic.safeParse({ ...food, section }).success).toBe(true)
  })

  it.each([undefined, 'adverbs'])('rejects the section "%s"', (section) => {
    expect(WordTopic.safeParse({ ...food, section }).success).toBe(false)
  })

  it.each([
    ['no name for the level of a word', {}],
    ['an empty name', { A2: '' }],
    ['a name for a level without words', { A1: 'Їжа', A2: 'Готуємо' }],
  ])('rejects %s', (_, names) => {
    expect(WordTopic.safeParse({ ...food, names }).success).toBe(false)
  })

  it('takes words from the lessons and names their levels too', () => {
    const withLessonWords = (names: object) =>
      WordTopic.safeParse({
        ...food,
        names,
        lessonWords: { 'cook-verb': 'A1' },
      }).success

    expect(withLessonWords({ A1: 'Їжа', A2: 'Готуємо' })).toBe(true)
    expect(withLessonWords({ A2: 'Готуємо' })).toBe(false)
  })

  it('requires a level for every word', () => {
    expect(isValid([{ ...garlic, level: undefined }])).toBe(false)
  })

  it('rejects a repeated word', () => {
    expect(isValid([garlic, garlic])).toBe(false)
  })

  it('rejects fields the database does not store', () => {
    expect(isValid([{ ...garlic, audio: 'garlic.mp3' }])).toBe(false)
  })
})
