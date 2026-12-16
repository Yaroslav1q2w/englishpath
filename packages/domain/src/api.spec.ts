import { CheckAnswersRequest, PublicExerciseSet } from './api.js'

describe('PublicExerciseSet', () => {
  it('drops the fields that give the answer away', () => {
    const set = PublicExerciseSet.parse({
      id: 'grammar-1',
      section: 'grammar',
      type: 'fill_gap',
      title: 'Пропуски',
      instruction: 'Встав.',
      bank: [],
      items: [
        {
          id: '1',
          sentence: 'He ___ dinner.',
          accepted: ["doesn't cook"],
          explanation: 'Після he — doesn’t.',
        },
      ],
    })

    expect(set.items).toEqual([{ id: '1', sentence: 'He ___ dinner.' }])
  })
})

describe('CheckAnswersRequest', () => {
  const answer = {
    setId: 'grammar-1',
    itemId: '1',
    answer: { type: 'fill_gap', text: 'works' },
  }
  const request = { answers: [answer] }

  it('accepts answers with their exercise and item', () => {
    expect(CheckAnswersRequest.safeParse(request).success).toBe(true)
  })

  it.each([
    ['an unknown field', { ...request, correct: true }],
    ['an unknown field in an answer', { answers: [{ ...answer, ok: 1 }] }],
    ['no answers', { answers: [] }],
    ['too many answers', { answers: Array(101).fill(answer) }],
    [
      'no item id',
      { answers: [{ setId: 'grammar-1', answer: answer.answer }] },
    ],
    [
      'an unknown answer type',
      { answers: [{ ...answer, answer: { type: 'quiz' } }] },
    ],
    [
      'a huge text',
      {
        answers: [
          { ...answer, answer: { type: 'fill_gap', text: 'a'.repeat(501) } },
        ],
      },
    ],
  ])('rejects %s', (_, body) => {
    expect(CheckAnswersRequest.safeParse(body).success).toBe(false)
  })
})
