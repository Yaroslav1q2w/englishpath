import { readFile } from 'node:fs/promises'
import { WordId } from '@englishpath/domain'
import { CEFR_J_FILE, parseCefrJ } from './cefr-j.js'

function parseRows(...rows: string[]) {
  return parseCefrJ(
    [
      'headword,pos,CEFR,CoreInventory 1,CoreInventory 2,Threshold',
      ...rows,
    ].join('\n'),
  )
}

describe('parseCefrJ', () => {
  it('turns a row into a draft word', () => {
    expect(parseRows('ability,noun,A2,,,')).toEqual([
      {
        id: 'ability-noun',
        word: 'ability',
        partOfSpeech: 'noun',
        level: 'A2',
      },
    ])
  })

  it('ignores the topic columns, even when they contain commas', () => {
    const words = parseRows('disk,noun,B1,Media,,"Free time, entertainment"')

    expect(words).toHaveLength(1)
  })

  it.each([
    ['tall,adjective,A1', 'adj'],
    ['seven,number,A1', 'num'],
    ['hi,interjection,A1', 'interj'],
    ['can,modal auxiliary,A1', 'verb'],
    ['is,be-verb,A1', 'verb'],
  ])('maps the part of speech of "%s" to "%s"', (row, partOfSpeech) => {
    expect(parseRows(row)[0].partOfSpeech).toBe(partOfSpeech)
  })

  it.each([
    ['color/colour,noun,A1', 'colour'],
    ['yogurt/yoghurt,noun,A2', 'yoghurt'],
    ['email/e-mail/E-mail,noun,A1', 'email'],
    ['doctor/Dr./Dr,noun,A1', 'doctor'],
  ])('picks the British spelling in "%s"', (row, word) => {
    expect(parseRows(row)[0].word).toBe(word)
  })

  it.each([
    ['cafe/café,noun,A1', 'cafe-noun'],
    ["o'clock,adverb,A1", 'oclock-adv'],
    ['a.m./A.M./am/AM,adverb,A1', 'am-adv'],
    ['MP3 player,noun,A2', 'mp3-player-noun'],
  ])('builds a valid id for "%s"', (row, id) => {
    expect(parseRows(row)[0].id).toBe(id)
  })

  it('merges repeated entries of one word and keeps the easiest level', () => {
    const words = parseRows('need,verb,A2', 'need,modal auxiliary,A1')

    expect(words).toEqual([
      { id: 'need-verb', word: 'need', partOfSpeech: 'verb', level: 'A1' },
    ])
  })

  it('numbers different words that would share an id', () => {
    const words = parseRows('March,noun,A1', 'march,noun,B1')

    expect(words.map(({ id }) => id)).toEqual(['march-noun', 'march-noun-2'])
  })

  it('skips fragments of contractions', () => {
    expect(parseRows("'m,be-verb,A1")).toEqual([])
  })

  it.each(['rent,gerund,A2', 'rent,verb,C1', 'rent'])(
    'reports the line of an invalid row "%s"',
    (row) => {
      expect(() => parseRows('ability,noun,A2', row)).toThrow('line 3')
    },
  )

  it('reads the whole CEFR-J list into unique valid ids', async () => {
    const words = parseCefrJ(await readFile(CEFR_J_FILE, 'utf-8'))
    const ids = words.map(({ id }) => id)

    expect(words.length).toBeGreaterThan(7700)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.filter((id) => !WordId.safeParse(id).success)).toEqual([])
  })
})
