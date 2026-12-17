import { hideOrder, toPublicSet } from './public-lesson.js'

describe('hideOrder', () => {
  it('returns the same words in another order', () => {
    const words = ['I', 'usually', 'get', 'up', 'early']

    const hidden = hideOrder(words)

    expect(hidden).not.toEqual(words)
    expect([...hidden].sort()).toEqual([...words].sort())
  })

  it.each([
    [['Ann', 'bakes', 'cakes']],
    [['a shower', 'breakfast', 'the shopping', 'to bed', 'up', 'from home']],
  ])('leaves no value in its answer place: %j', (values) => {
    const hidden = hideOrder(values)

    expect(hidden.filter((value, index) => value === values[index])).toEqual([])
  })

  it('always gives the same order for the same words', () => {
    const words = ['She', 'usually', 'wears', 'glasses']

    expect(hideOrder(words)).toEqual(hideOrder(words))
  })
})

describe('toPublicSet', () => {
  const fields = { section: 'words', title: 'Вправа', instruction: 'Зроби.' }

  it('gives items their numbers as ids and drops answers and explanations', () => {
    const set = toPublicSet('words-1', {
      ...fields,
      section: 'words',
      type: 'true_false',
      items: [
        { statement: 'Max is tall.', answer: true, explanation: 'Так.' },
        { statement: 'Max is bald.', answer: false },
      ],
    })

    expect(set).toEqual({
      ...fields,
      id: 'words-1',
      type: 'true_false',
      items: [
        { id: '1', statement: 'Max is tall.' },
        { id: '2', statement: 'Max is bald.' },
      ],
    })
  })

  it('does not keep the pairs of a match in their own order', () => {
    const set = toPublicSet('words-2', {
      ...fields,
      section: 'words',
      type: 'match',
      items: [
        { left: 'a', right: 'apple' },
        { left: 'b', right: 'banana' },
        { left: 'c', right: 'cherry' },
      ],
    })

    expect(set).toMatchObject({ rights: ['banana', 'cherry', 'apple'] })
  })

  it('shows the bank of a fill_gap only when the exercise asks for it', () => {
    const items = [
      { sentence: 'She ___ here.', accepted: ['works', 'is working'] },
      { sentence: 'I ___ him.', accepted: ['know'] },
    ]
    const withBank = toPublicSet('grammar-1', {
      ...fields,
      section: 'grammar',
      type: 'fill_gap',
      bank: true,
      items,
    })
    const withoutBank = toPublicSet('grammar-2', {
      ...fields,
      section: 'grammar',
      type: 'fill_gap',
      bank: false,
      items,
    })

    expect(withBank).toMatchObject({ bank: ['know', 'works'] })
    expect(withoutBank).toMatchObject({ bank: [] })
  })

  it('keeps the sample of an answer about yourself for after the check', () => {
    const set = toPublicSet('practice-3', {
      ...fields,
      section: 'practice',
      type: 'personal',
      items: [
        {
          prompt: 'Який твій друг?',
          starter: 'My friend is …',
          sample: 'My friend is very kind.',
        },
      ],
    })

    expect(set).toEqual({
      ...fields,
      id: 'practice-3',
      section: 'practice',
      type: 'personal',
      items: [
        { id: '1', prompt: 'Який твій друг?', starter: 'My friend is …' },
      ],
    })
  })
})
