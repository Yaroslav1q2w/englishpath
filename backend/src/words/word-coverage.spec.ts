import type { DraftWord } from './cefr-j.js'
import { checkWordCoverage } from './word-coverage.js'

function draft(id: string, level: DraftWord['level']): DraftWord {
  return { id, word: id.split('-')[0], partOfSpeech: 'noun', level }
}

const drafts = [
  draft('apple-noun', 'A1'),
  draft('advice-noun', 'A2'),
  draft('cassette-noun', 'A2'),
  draft('evidence-noun', 'B1'),
]

describe('checkWordCoverage', () => {
  it('accepts a list where every A1–A2 word is published or excluded', () => {
    expect(
      checkWordCoverage(drafts, ['apple-noun', 'advice-noun'], {
        outdated: ['cassette-noun'],
      }),
    ).toEqual([])
  })

  it('names the words that are neither published nor excluded', () => {
    expect(checkWordCoverage(drafts, ['apple-noun'], {})).toEqual([
      'CEFR-J A2 word "advice-noun" is neither published nor excluded',
      'CEFR-J A2 word "cassette-noun" is neither published nor excluded',
    ])
  })

  it('does not ask about the words of later levels', () => {
    const errors = checkWordCoverage(drafts, ['apple-noun', 'advice-noun'], {
      outdated: ['cassette-noun'],
    })

    expect(errors.join()).not.toContain('evidence-noun')
  })

  it('finds a word that is excluded but published', () => {
    expect(
      checkWordCoverage(
        drafts,
        ['apple-noun', 'advice-noun', 'cassette-noun'],
        {
          outdated: ['cassette-noun'],
        },
      ),
    ).toEqual(['word "cassette-noun" is published, yet excluded as outdated'])
  })

  it('finds an excluded word that is not an A1–A2 word of CEFR-J', () => {
    expect(
      checkWordCoverage(drafts, ['apple-noun', 'advice-noun'], {
        outdated: ['cassette-noun'],
        later: ['evidence-noun', 'casette-noun'],
      }),
    ).toEqual([
      'word "evidence-noun" (later) is not an A1–A2 word of CEFR-J',
      'word "casette-noun" (later) is not an A1–A2 word of CEFR-J',
    ])
  })

  it('finds a word excluded for two reasons', () => {
    expect(
      checkWordCoverage(drafts, ['apple-noun', 'advice-noun'], {
        outdated: ['cassette-noun'],
        rare: ['cassette-noun'],
      }),
    ).toEqual(['word "cassette-noun" is excluded twice: as outdated and rare'])
  })
})
