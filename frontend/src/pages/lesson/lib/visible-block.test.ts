import { blockAtLine } from './visible-block'

describe('blockAtLine', () => {
  const blocks = (...tops: number[]) =>
    tops.map((top, index) => ({ id: `block-${index + 1}`, top }))

  it('is the first block while nothing has reached the line', () => {
    expect(blockAtLine(blocks(300, 900), 250)).toBe('block-1')
  })

  it('is the last block that has passed the line', () => {
    expect(blockAtLine(blocks(-800, -100, 200, 700), 250)).toBe('block-3')
  })

  it('is undefined for a page without blocks', () => {
    expect(blockAtLine([], 250)).toBeUndefined()
  })
})
