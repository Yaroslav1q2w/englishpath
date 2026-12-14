import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { WordTopic } from '@englishpath/domain'
import { findRepeatedWords, readTopics } from './topic-files.js'

function topic(id: string, ...wordIds: string[]): WordTopic {
  return {
    id,
    section: 'topics',
    position: 1,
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

describe('findRepeatedWords', () => {
  it('accepts words described once', () => {
    expect(
      findRepeatedWords([topic('food', 'a'), topic('home', 'b')], ['c']),
    ).toEqual([])
  })

  it('reports a word described in two topics', () => {
    expect(
      findRepeatedWords([topic('food', 'a'), topic('home', 'a')], []),
    ).toEqual([expect.stringContaining('"a"')])
  })

  it('reports a word already described in a lesson', () => {
    expect(findRepeatedWords([topic('food', 'a')], ['a'])).toEqual([
      expect.stringContaining('"a"'),
    ])
  })
})
