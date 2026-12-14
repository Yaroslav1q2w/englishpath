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

function isValid(words: object[]): boolean {
  return WordTopic.safeParse({ id: 'food', name: 'Їжа', words }).success
}

describe('WordTopic', () => {
  it('accepts a topic with complete words', () => {
    expect(isValid([garlic])).toBe(true)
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
