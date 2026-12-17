import type { ExerciseSet, Word } from '@englishpath/domain'
import { checkWordPractice, wordPattern } from './word-practice.js'

describe('wordPattern', () => {
  it.each([
    ['tall', 'She is taller than me.'],
    ['polite', 'He answered politely.'],
    ['friendly', 'She is friendlier now.'],
    ['look like', 'He looks like his dad.'],
    ['have breakfast', 'She has breakfast at seven.'],
    ['get up', 'Max got up early.'],
    ['hard-working', 'They are hard-working.'],
  ])('finds "%s" in "%s"', (word, text) => {
    expect(wordPattern(word).test(text)).toBe(true)
  })

  it.each([
    ['friendly', 'He is unfriendly.'],
    ['tall', 'Put it on the stall.'],
    ['look like', 'Look! I like it.'],
  ])('does not find "%s" in "%s"', (word, text) => {
    expect(wordPattern(word).test(text)).toBe(false)
  })
})

describe('checkWordPractice', () => {
  const words: Word[] = [
    word('tall-adj', 'tall'),
    word('shy-adj', 'shy'),
    word('bald-adj', 'bald'),
  ]
  const set = (
    section: ExerciseSet['section'],
    statements: string[],
  ): ExerciseSet => ({
    section,
    type: 'true_false',
    title: 'Вправа',
    instruction: 'Зроби.',
    items: statements.map((statement) => ({ statement, answer: true })),
  })

  it('reports the words that are in fewer than two items', () => {
    const errors = checkWordPractice({
      id: 'a2-u01-l02',
      newWords: words,
      exercises: [
        set('words', ['Max is tall.', 'Max is shy.']),
        set('reading', ['Is Max tall and shy?']),
      ],
    })

    expect(errors).toEqual([
      'a2-u01-l02: new word "bald-adj" is in 0 exercise item(s), needs at least 2',
    ])
  })

  it('counts an item once, however often it has the word', () => {
    const errors = checkWordPractice({
      id: 'a2-u01-l02',
      newWords: [words[0]],
      exercises: [set('words', ['Tall, taller, the tallest.'])],
    })

    expect(errors).toHaveLength(1)
  })

  it('does not count the test, the review and the extra exercises', () => {
    const errors = checkWordPractice({
      id: 'a2-u01-l02',
      newWords: [words[0]],
      exercises: [
        set('test', ['Max is tall.']),
        set('review', ['Max is tall.']),
        set('extra', ['Max is tall.']),
      ],
    })

    expect(errors).toHaveLength(1)
  })
})

function word(id: string, text: string): Word {
  return {
    id,
    word: text,
    partOfSpeech: 'adj',
    translation: 'переклад',
    ipa: '/x/',
    example: { en: 'Example.', uk: 'Приклад.' },
  }
}
