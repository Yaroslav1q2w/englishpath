import { parseLevel } from './parse-level'

describe('parseLevel', () => {
  it.each(['a2', 'A2'])('reads the level from "%s"', (param) => {
    expect(parseLevel(param)).toBe('A2')
  })

  it.each([undefined, '', 'c1', 'food'])('finds no level in "%s"', (param) => {
    expect(parseLevel(param)).toBeUndefined()
  })
})
