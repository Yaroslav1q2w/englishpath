import { correctAnswers, lessonFixture as lesson } from '../lesson.fixture'
import { lessonResult } from './lesson-result'
import { EMPTY_SESSION, type LessonSession } from './lesson-session.store'
import { allTasks, firstOpenStep, isStepOpen } from './lesson-steps'

function sessionWith(correct: number, wrong = 0): LessonSession {
  const answered = allTasks(lesson).slice(0, correct + wrong)
  return {
    viewedSteps: ['intro', 'words', 'grammar'],
    wordsSeen: 2,
    results: Object.fromEntries(
      answered.map(({ taskId }, index) => [
        taskId,
        {
          answer: correctAnswers[taskId],
          correct: index < correct,
          correctAnswer: correctAnswers[taskId],
        },
      ]),
    ),
  }
}

describe('firstOpenStep', () => {
  it.each([
    ['a new lesson', EMPTY_SESSION, 'intro'],
    [
      'after the intro',
      { ...EMPTY_SESSION, viewedSteps: ['intro' as const] },
      'words',
    ],
    ['no questions answered', sessionWith(0), 'reading'],
    ['the text is done', sessionWith(1), 'practice'],
    ['one exercise is left', sessionWith(4), 'practice'],
    ['everything is answered', sessionWith(3, 2), 'summary'],
  ])('%s -> %s', (_, session, expected) => {
    expect(firstOpenStep(lesson, session)).toBe(expected)
  })
})

describe('isStepOpen', () => {
  it('opens done steps and the first one after them', () => {
    const session = sessionWith(0)

    expect(isStepOpen('words', lesson, session)).toBe(true)
    expect(isStepOpen('reading', lesson, session)).toBe(true)
    expect(isStepOpen('practice', lesson, session)).toBe(false)
    expect(isStepOpen('summary', lesson, session)).toBe(false)
  })
})

describe('lessonResult', () => {
  it('is passed with 4 correct tasks out of 5', () => {
    const { score, mistakes } = lessonResult(lesson, sessionWith(4, 1))

    expect(score).toMatchObject({ percent: 80, passed: true })
    expect(mistakes.map(({ taskId }) => taskId)).toEqual(['exercise:e4'])
  })

  it('is not passed with 3 correct tasks out of 5', () => {
    expect(lessonResult(lesson, sessionWith(3, 2)).score).toMatchObject({
      percent: 60,
      passed: false,
    })
  })
})
