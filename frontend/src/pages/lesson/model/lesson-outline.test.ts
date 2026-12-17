import { lessonFixture } from '../lesson.fixture'
import { EMPTY_SESSION, type LessonSession } from './lesson-session.store'
import { lessonOutline, outlinePages } from './lesson-outline'
import {
  lessonProgress,
  pageStatus,
  resumePage,
  testScore,
} from './page-status'

const outline = lessonOutline(lessonFixture)
const pages = outlinePages(outline)
const pageById = (id: string) => pages.find((page) => page.id === id)!

const checked = (correct: boolean) => ({
  answer: { type: 'true_false' as const, value: true },
  correct,
  correctAnswer: { type: 'true_false' as const, value: true },
  explanation: null,
})

function testResults(correctCount: number): LessonSession['results'] {
  return {
    'test-1': Object.fromEntries(
      [1, 2, 3, 4, 5].map((id) => [String(id), checked(id <= correctCount)]),
    ),
  }
}

describe('lessonOutline', () => {
  it('names a rule page after its part of the rule', () => {
    expect(pageById('rule-2')).toMatchObject({
      kind: 'rule',
      title: 'Заперечення',
      number: 2,
    })
  })

  it('builds the sections from the lesson and skips the empty ones', () => {
    expect(
      outline.map(({ title, pages }) => [title, pages.map(({ id }) => id)]),
    ).toEqual([
      ['Початок', ['overview', 'warm-up']],
      ['Повторення', ['review-1']],
      ['Граматика', ['rule-1', 'rule-2', 'cheat-sheet']],
      ['Слова', ['words', 'words-1']],
      ['Граматика на практиці', ['grammar-1']],
      ['Читання', ['reading']],
      ['Діалог', ['listening-1', 'dialogue']],
      ['Практика', ['practice-1']],
      ['Перевір себе', ['test']],
    ])
  })
})

describe('pageStatus', () => {
  it('marks a page without tasks as done once it is opened', () => {
    const session = { ...EMPTY_SESSION, visited: ['words'] }

    expect(pageStatus(pageById('words'), lessonFixture, session)).toBe('done')
    expect(pageStatus(pageById('rule-1'), lessonFixture, session)).toBe('new')
  })

  it.each([
    [[true, true], 'done'],
    [[true, false], 'mistakes'],
    [[true], 'mistakes'],
  ])('marks an exercise with results %j as %s', (results, expected) => {
    const session = {
      ...EMPTY_SESSION,
      results: {
        'words-1': Object.fromEntries(
          results.map((correct, index) => [
            String(index + 1),
            checked(correct),
          ]),
        ),
      },
    }

    expect(pageStatus(pageById('words-1'), lessonFixture, session)).toBe(
      expected,
    )
  })
})

describe('testScore', () => {
  it('is null until every item of the test is checked', () => {
    const session = {
      ...EMPTY_SESSION,
      results: { 'test-1': { '1': checked(true) } },
    }

    expect(testScore(lessonFixture, session)).toBeNull()
  })

  it.each([
    [4, 80, true],
    [3, 60, false],
  ])('%i of 5 is %i%%, passed: %s', (correctCount, percent, passed) => {
    const session = { ...EMPTY_SESSION, results: testResults(correctCount) }

    expect(testScore(lessonFixture, session)).toMatchObject({
      percent,
      passed,
    })
    expect(pageStatus(pageById('test'), lessonFixture, session)).toBe(
      passed ? 'done' : 'mistakes',
    )
  })
})

describe('resumePage', () => {
  it('opens the overview of a new lesson', () => {
    expect(resumePage(outline, lessonFixture, EMPTY_SESSION).id).toBe(
      'overview',
    )
  })

  it('opens the first page that is not done', () => {
    const session = { ...EMPTY_SESSION, visited: ['overview', 'warm-up'] }

    expect(resumePage(outline, lessonFixture, session).id).toBe('review-1')
  })
})

describe('lessonProgress', () => {
  it('counts the pages that are done', () => {
    const session = {
      ...EMPTY_SESSION,
      visited: ['overview', 'words'],
      results: testResults(5),
    }

    expect(lessonProgress(outline, lessonFixture, session)).toEqual({
      done: 3,
      total: pages.length,
    })
  })
})
