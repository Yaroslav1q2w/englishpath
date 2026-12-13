import { plural } from './plural'

describe('plural', () => {
  it.each([
    [1, '1 слово'],
    [3, '3 слова'],
    [5, '5 слів'],
    [11, '11 слів'],
    [21, '21 слово'],
    [22, '22 слова'],
  ])('%i', (count, expected) => {
    expect(plural(count, 'слово', 'слова', 'слів')).toBe(expected)
  })
})
