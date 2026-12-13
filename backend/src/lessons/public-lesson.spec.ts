import { hideOrder } from './public-lesson.js'

describe('hideOrder', () => {
  it('returns the same words in another order', () => {
    const words = ['I', 'usually', 'get', 'up', 'early']

    const hidden = hideOrder(words)

    expect(hidden).not.toEqual(words)
    expect([...hidden].sort()).toEqual([...words].sort())
  })

  it('changes the order even when the answer is already alphabetical', () => {
    expect(hideOrder(['Ann', 'bakes', 'cakes'])).toEqual([
      'cakes',
      'bakes',
      'Ann',
    ])
  })

  it('always gives the same order for the same words', () => {
    const words = ['She', 'usually', 'wears', 'glasses']

    expect(hideOrder(words)).toEqual(hideOrder(words))
  })
})
