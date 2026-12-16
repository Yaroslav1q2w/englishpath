import {
  EMPTY_SESSION,
  clearItems,
  getSession,
  markVisited,
  saveResults,
  useLessonSessionStore,
} from './lesson-session.store'

const STORAGE_KEY = 'englishpath:lesson-session'
const LESSON = 'a2-u01-l01'

async function restoreFrom(saved: string) {
  localStorage.setItem(STORAGE_KEY, saved)
  await useLessonSessionStore.persist.rehydrate()
}

const answer = (itemId: string, text: string) => ({
  setId: 'grammar-1',
  itemId,
  answer: { type: 'fill_gap' as const, text },
})

const result = (itemId: string, correct: boolean) => ({
  setId: 'grammar-1',
  itemId,
  correct,
  correctAnswer: { type: 'fill_gap' as const, text: 'works' },
  explanation: null,
})

const saved = (correct: boolean, text: string) => ({
  answer: { type: 'fill_gap', text },
  correct,
  correctAnswer: { type: 'fill_gap', text: 'works' },
  explanation: null,
})

describe('lesson session', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    useLessonSessionStore.setState({ sessions: {} })
    localStorage.clear()
  })

  it('keeps sessions of different lessons apart', () => {
    markVisited(LESSON, 'words')

    expect(getSession(LESSON).visited).toEqual(['words'])
    expect(getSession('a2-u01-l02')).toEqual(EMPTY_SESSION)
  })

  it('saves every result with the answer that was given', () => {
    saveResults(
      LESSON,
      [answer('1', 'works'), answer('2', 'work')],
      [result('2', false), result('1', true)],
    )

    expect(getSession(LESSON).results['grammar-1']).toEqual({
      '1': saved(true, 'works'),
      '2': saved(false, 'work'),
    })
  })

  it('clears only the given items', () => {
    saveResults(
      LESSON,
      [answer('1', 'works'), answer('2', 'work')],
      [result('1', true), result('2', false)],
    )

    clearItems(LESSON, 'grammar-1', ['2'])

    expect(Object.keys(getSession(LESSON).results['grammar-1'])).toEqual(['1'])
  })

  it('restores saved data', async () => {
    const session = { ...EMPTY_SESSION, visited: ['words'] }

    await restoreFrom(
      JSON.stringify({ state: { sessions: { x: session } }, version: 2 }),
    )

    expect(getSession('x')).toEqual(session)
  })

  it.each([
    ['broken JSON', '{broken'],
    ['data of another shape', '{"state":{"sessions":{"x":1}},"version":2}'],
    [
      'a session of the old step-by-step lesson',
      '{"state":{"sessions":{"x":{"viewedSteps":[],"wordsSeen":1,"results":{}}}},"version":1}',
    ],
  ])('starts from scratch with %s', async (_, saved) => {
    await restoreFrom(saved)

    expect(getSession('x')).toEqual(EMPTY_SESSION)
  })
})
