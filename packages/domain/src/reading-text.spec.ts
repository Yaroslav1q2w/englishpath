import { parseReadingText, wordRefs } from './reading-text.js'

describe('parseReadingText', () => {
  it('splits a paragraph into plain text and words', () => {
    expect(parseReadingText('I [usually](usually-adv) work.')).toEqual([
      [
        { text: 'I ' },
        { text: 'usually', wordId: 'usually-adv' },
        { text: ' work.' },
      ],
    ])
  })

  it('splits paragraphs by an empty line', () => {
    expect(parseReadingText('One.\n\nTwo.')).toEqual([
      [{ text: 'One.' }],
      [{ text: 'Two.' }],
    ])
  })
})

describe('wordRefs', () => {
  it('returns word ids linked in a text, in order', () => {
    expect(wordRefs('I [usually](usually-adv) [get up](get-up-verb).')).toEqual(
      ['usually-adv', 'get-up-verb'],
    )
  })

  it('returns an empty list for plain text', () => {
    expect(wordRefs('No links here.')).toEqual([])
  })
})
