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

const food = { id: 'food', name: 'Їжа', section: 'topics', words: [garlic] }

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
