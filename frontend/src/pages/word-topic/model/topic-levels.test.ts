import { foodTopic } from '@/test/topic.fixture'
import { groupByLevel } from './topic-levels'

describe('groupByLevel', () => {
  it('keeps only the levels that have words', () => {
    const levels = groupByLevel(foodTopic.words)

    expect(levels.map(({ level, words }) => [level, words.length])).toEqual([
      ['A1', 2],
      ['A2', 1],
    ])
  })
})
