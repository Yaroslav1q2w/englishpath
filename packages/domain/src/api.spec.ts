import { CheckAnswerRequest, PublicExercise } from './api.js'

describe('PublicExercise', () => {
  it('drops the fields that give the answer away', () => {
    const exercise = PublicExercise.parse({
      type: 'fill_gap',
      taskId: 'exercise:e1',
      sentence: 'He ___ dinner.',
      accepted: ["doesn't cook"],
    })

    expect(exercise).toEqual({
      type: 'fill_gap',
      taskId: 'exercise:e1',
      sentence: 'He ___ dinner.',
    })
  })
})

describe('CheckAnswerRequest', () => {
  const request = {
    taskId: 'exercise:e1',
    answer: { type: 'fill_gap', text: 'works' },
  }

  it('accepts a task id with an answer', () => {
    expect(CheckAnswerRequest.safeParse(request).success).toBe(true)
  })

  it.each([
    ['an unknown field', { ...request, correct: true }],
    ['no task id', { answer: request.answer }],
    ['an unknown answer type', { ...request, answer: { type: 'quiz' } }],
    [
      'a huge text',
      { ...request, answer: { type: 'fill_gap', text: 'a'.repeat(501) } },
    ],
  ])('rejects %s', (_, body) => {
    expect(CheckAnswerRequest.safeParse(body).success).toBe(false)
  })
})
