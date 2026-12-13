import {
  EMPTY_SESSION,
  getSession,
  markWordsSeen,
  useLessonSessionStore,
} from './lesson-session.store'

const STORAGE_KEY = 'englishpath:lesson-session'

async function restoreFrom(saved: string) {
  localStorage.setItem(STORAGE_KEY, saved)
  await useLessonSessionStore.persist.rehydrate()
}

describe('lesson session', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    useLessonSessionStore.setState({ sessions: {} })
    localStorage.clear()
  })

  it('keeps sessions of different lessons apart', () => {
    markWordsSeen('a2-u01-l01', 3)

    expect(getSession('a2-u01-l01').wordsSeen).toBe(3)
    expect(getSession('a2-u01-l02')).toEqual(EMPTY_SESSION)
  })

  it('restores saved data', async () => {
    const session = { ...EMPTY_SESSION, wordsSeen: 5 }

    await restoreFrom(
      JSON.stringify({ state: { sessions: { x: session } }, version: 1 }),
    )

    expect(getSession('x')).toEqual(session)
  })

  it.each([
    ['broken JSON', '{broken'],
    ['data of another shape', '{"state":{"sessions":{"x":1}},"version":1}'],
  ])('starts from scratch with %s', async (_, saved) => {
    await restoreFrom(saved)

    expect(getSession('x')).toEqual(EMPTY_SESSION)
  })
})
