import { hasUnclosedEmphasis, parseEmphasis, plainText } from './emphasis.js'

describe('parseEmphasis', () => {
  it('splits a text into plain and highlighted parts', () => {
    expect(parseEmphasis('She work**s** from home.')).toEqual([
      { text: 'She work', strong: false },
      { text: 's', strong: true },
      { text: ' from home.', strong: false },
    ])
  })

  it('keeps a text without marks as one plain part', () => {
    expect(parseEmphasis('I cook.')).toEqual([
      { text: 'I cook.', strong: false },
    ])
  })

  it('handles a highlight at the start', () => {
    expect(parseEmphasis('**Does** she cook?')).toEqual([
      { text: 'Does', strong: true },
      { text: ' she cook?', strong: false },
    ])
  })
})

describe('plainText', () => {
  it('removes the marks', () => {
    expect(plainText('**Does** she work**s**?')).toBe('Does she works?')
  })
})

describe('hasUnclosedEmphasis', () => {
  it.each([
    ['She work**s**.', false],
    ['No marks.', false],
    ['She work**s.', true],
    ['**a** and **b', true],
  ])('"%s" → %s', (text, expected) => {
    expect(hasUnclosedEmphasis(text)).toBe(expected)
  })
})
