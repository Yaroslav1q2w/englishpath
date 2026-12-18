import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Word, WordTopic } from '@englishpath/domain'
import { addLessonWords, checkTopicWords, readTopics } from './topic-files.js'

function topic(id: string, ...wordIds: string[]): WordTopic {
  return {
    id,
    names: { A1: id },
    words: wordIds.map((wordId) => ({
      id: wordId,
      word: wordId,
      partOfSpeech: 'noun',
      level: 'A1',
      translation: 'слово',
      ipa: '/x/',
      example: { en: 'Example.', uk: 'Приклад.' },
    })),
  }
}

describe('readTopics', () => {
  let dir: string

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'englishpath-'))
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('reads every topic in the folder', async () => {
    await writeFile(join(dir, 'food.json'), JSON.stringify(topic('food', 'a')))
    await writeFile(join(dir, 'home.json'), JSON.stringify(topic('home', 'b')))

    const { topics, errors } = await readTopics(dir)

    expect(errors).toEqual([])
    expect(topics.map(({ id }) => id)).toEqual(['food', 'home'])
  })

  it('leaves out the list of excluded CEFR-J words', async () => {
    await writeFile(join(dir, 'food.json'), JSON.stringify(topic('food', 'a')))
    await writeFile(join(dir, 'cefr-j-excluded.json'), '{ "rare": ["b"] }')

    const { topics, errors } = await readTopics(dir)

    expect(errors).toEqual([])
    expect(topics.map(({ id }) => id)).toEqual(['food'])
  })

  it('leaves out the order of topics', async () => {
    await writeFile(join(dir, 'food.json'), JSON.stringify(topic('food', 'a')))
    await writeFile(join(dir, 'topic-order.json'), '{ "A1": ["food"] }')

    const { topics, errors } = await readTopics(dir)

    expect(errors).toEqual([])
    expect(topics.map(({ id }) => id)).toEqual(['food'])
  })

  it('reports an invalid file by name', async () => {
    await writeFile(join(dir, 'food.json'), '{ "id": "food" }')

    const { errors } = await readTopics(dir)

    expect(errors).toContainEqual(expect.stringMatching(/^food\.json: names: /))
  })

  it('reports a topic whose id does not match its file name', async () => {
    await writeFile(join(dir, 'home.json'), JSON.stringify(topic('food', 'a')))

    const { errors } = await readTopics(dir)

    expect(errors).toEqual([expect.stringContaining('expected "home"')])
  })

  it('finds no errors in the real topics', async () => {
    const { topics, errors } = await readTopics()

    expect(errors).toEqual([])
    expect(topics.map(({ id }) => id)).toContain('food')
  })
})

describe('checkTopicWords', () => {
  const withLessonWord = (id: string, wordId: string): WordTopic => ({
    ...topic(id, `${id}-noun`),
    lessonWords: { [wordId]: 'A1' },
  })

  it('accepts words described once', () => {
    expect(
      checkTopicWords([topic('food', 'a'), topic('home', 'b')], ['c']),
    ).toEqual([])
  })

  it('reports a word described in two topics', () => {
    expect(
      checkTopicWords([topic('food', 'a'), topic('home', 'a')], []),
    ).toEqual([expect.stringContaining('"a"')])
  })

  it('reports a word already described in a lesson', () => {
    expect(checkTopicWords([topic('food', 'a')], ['a'])).toEqual([
      expect.stringContaining('"a"'),
    ])
  })

  it('accepts a word taken from a lesson', () => {
    expect(checkTopicWords([withLessonWord('food', 'cook')], ['cook'])).toEqual(
      [],
    )
  })

  it('reports a lesson word that no lesson has', () => {
    expect(checkTopicWords([withLessonWord('food', 'cook')], [])).toEqual([
      'topic "food": no lesson has the word "cook"',
    ])
  })

  it('reports a lesson word taken by two topics', () => {
    expect(
      checkTopicWords(
        [withLessonWord('food', 'cook'), withLessonWord('home', 'cook')],
        ['cook'],
      ),
    ).toEqual(['topic "home": word "cook" is already in topic "food"'])
  })
})

describe('addLessonWords', () => {
  it('describes the word as the lesson does, with the level of the topic', () => {
    const cook: Word = {
      id: 'cook-verb',
      word: 'cook',
      partOfSpeech: 'verb',
      translation: 'готувати',
      ipa: '/kʊk/',
      example: { en: 'I cook.', uk: 'Я готую.' },
      audio: 'cook.mp3',
    }
    const food: WordTopic = {
      ...topic('food', 'tea'),
      lessonWords: { 'cook-verb': 'A2' },
    }

    const { words } = addLessonWords(food, [cook])

    expect(words).toEqual([
      ...food.words,
      {
        id: 'cook-verb',
        word: 'cook',
        partOfSpeech: 'verb',
        level: 'A2',
        translation: 'готувати',
        ipa: '/kʊk/',
        example: { en: 'I cook.', uk: 'Я готую.' },
      },
    ])
  })
})
