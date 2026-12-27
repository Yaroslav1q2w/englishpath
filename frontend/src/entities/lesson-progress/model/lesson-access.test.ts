import { lessonAccess } from './lesson-access'

const lessons = [
  { id: 'a2-u01-l01', level: 'A2' },
  { id: 'a2-u01-l02', level: 'A2' },
] as const

describe('lessonAccess', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('keeps the course order by default', () => {
    expect(lessonAccess(lessons, 'a2-u01-l02', {})).toBe('locked')
  })

  it('opens every lesson in development when lessons are unlocked', () => {
    vi.stubEnv('VITE_UNLOCK_LESSONS', 'true')

    expect(lessonAccess(lessons, 'a2-u01-l02', {})).toBe('open')
    expect(lessonAccess(lessons, 'a2-u01-l01', { 'a2-u01-l01': 90 })).toBe(
      'passed',
    )
  })

  it('ignores the setting outside development', () => {
    vi.stubEnv('VITE_UNLOCK_LESSONS', 'true')
    vi.stubEnv('DEV', false)

    expect(lessonAccess(lessons, 'a2-u01-l02', {})).toBe('locked')
  })
})
