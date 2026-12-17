import { formatDuration } from './duration'

describe('formatDuration', () => {
  it.each([
    [45, '45 хв'],
    [60, '1 год'],
    [80, '1 год 20 хв'],
    [125, '2 год 5 хв'],
  ])('%i minutes -> %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected)
  })
})
