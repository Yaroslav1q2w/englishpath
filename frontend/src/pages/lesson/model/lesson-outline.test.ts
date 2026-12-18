import { lessonFixture } from '../lesson.fixture'
import { EMPTY_SESSION, type LessonSession } from './lesson-session.store'
import {
  entryAddress,
  entryPath,
  lessonOutline,
  lessonPages,
  nextEntry,
  outlineEntries,
} from './lesson-outline'
import {
  entryStatus,
  lessonProgress,
  resumeEntry,
  testScore,
} from './page-status'

const outline = lessonOutline(lessonFixture)
const entries = outlineEntries(outline)
const entryById = (id: string) => entries.find((entry) => entry.id === id)!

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
  it('names a rule after its part of the rule', () => {
    expect(entryById('rule-2')).toMatchObject({
      kind: 'rule',
      title: 'Заперечення',
      number: 2,
    })
  })

  it('builds the sections from the lesson and skips the empty ones', () => {
    expect(
      outline.map(({ title, entries }) => [title, entries.map(({ id }) => id)]),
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

describe('lessonPages', () => {
  it('gives each part of the rule a page and each practice section one page', () => {
    expect(
      lessonPages(outline).map(({ id, entries }) => [
        id,
        entries.map(({ id }) => id),
      ]),
    ).toEqual([
      ['overview', ['overview']],
      ['warm-up', ['warm-up']],
      ['review', ['review-1']],
      ['rule-1', ['rule-1']],
      ['rule-2', ['rule-2']],
      ['cheat-sheet', ['cheat-sheet']],
      ['words', ['words', 'words-1']],
      ['grammar-practice', ['grammar-1']],
      ['reading', ['reading']],
      ['dialogue', ['listening-1', 'dialogue']],
      ['practice', ['practice-1']],
      ['test', ['test']],
    ])
  })
})

describe('entryAddress', () => {
  it.each([
    ['rule-2', { pageId: 'rule-2' }],
    ['words', { pageId: 'words' }],
    ['words-1', { pageId: 'words', hash: 'words-1' }],
    ['review-1', { pageId: 'review' }],
    ['dialogue', { pageId: 'dialogue', hash: 'dialogue' }],
  ])('finds %s at %j', (entryId, address) => {
    expect(entryAddress(outline, entryId)).toEqual(address)
  })

  it('is undefined for an unknown entry', () => {
    expect(entryAddress(outline, 'homework')).toBeUndefined()
  })

  it('makes a path with the anchor, and leads an unknown entry to the overview', () => {
    const lessonId = lessonFixture.id

    expect(entryPath(lessonId, outline, 'words-1')).toBe(
      `/lessons/${lessonId}/words#words-1`,
    )
    expect(entryPath(lessonId, outline, 'homework')).toBe(
      `/lessons/${lessonId}/overview`,
    )
  })
})

describe('nextEntry', () => {
  it('goes on to the next section after the last entry of a page', () => {
    expect(nextEntry(outline, 'words')?.id).toBe('words-1')
    expect(nextEntry(outline, 'words-1')?.id).toBe('grammar-1')
    expect(nextEntry(outline, 'test')).toBeUndefined()
  })
})

describe('entryStatus', () => {
  it('marks an entry without tasks as done once it is opened', () => {
    const session = { ...EMPTY_SESSION, visited: ['words'] }

    expect(entryStatus(entryById('words'), lessonFixture, session)).toBe('done')
    expect(entryStatus(entryById('rule-1'), lessonFixture, session)).toBe('new')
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

    expect(entryStatus(entryById('words-1'), lessonFixture, session)).toBe(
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
    expect(entryStatus(entryById('test'), lessonFixture, session)).toBe(
      passed ? 'done' : 'mistakes',
    )
  })
})

describe('resumeEntry', () => {
  it('opens the overview of a new lesson', () => {
    expect(resumeEntry(outline, lessonFixture, EMPTY_SESSION).id).toBe(
      'overview',
    )
  })

  it('opens the first entry that is not done', () => {
    const session = { ...EMPTY_SESSION, visited: ['overview', 'warm-up'] }

    expect(resumeEntry(outline, lessonFixture, session).id).toBe('review-1')
  })
})

describe('lessonProgress', () => {
  it('counts the entries that are done', () => {
    const session = {
      ...EMPTY_SESSION,
      visited: ['overview', 'words'],
      results: testResults(5),
    }

    expect(lessonProgress(outline, lessonFixture, session)).toEqual({
      done: 3,
      total: entries.length,
    })
  })
})
