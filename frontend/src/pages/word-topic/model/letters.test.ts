import { topicWord } from '@/test/topic.fixture'
import { groupByLetter } from './letters'

describe('groupByLetter', () => {
  it('groups words by the first letter, ignoring case', () => {
    const groups = groupByLetter([
      topicWord('apple', 'A1', 'яблуко'),
      topicWord('April', 'A1', 'квітень'),
      topicWord('bread', 'A1', 'хліб'),
    ])

    expect(
      groups.map(({ letter, words }) => [letter, words.map((w) => w.word)]),
    ).toEqual([
      ['A', ['apple', 'April']],
      ['B', ['bread']],
    ])
  })
})
