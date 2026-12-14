import { foodSummary, numbersSummary } from '@/test/topic.fixture'
import { countWords, topicsOfLevel } from './level-topics'

const topics = [foodSummary, numbersSummary]

describe('topicsOfLevel', () => {
  it('takes the word count and the examples of the level', () => {
    expect(topicsOfLevel([foodSummary], 'A2')).toEqual([
      {
        id: 'food',
        name: 'Їжа',
        section: 'topics',
        wordCount: 1,
        examples: ['garlic'],
      },
    ])
  })

  it('skips the topics without words of the level', () => {
    expect(topicsOfLevel(topics, 'A2').map(({ id }) => id)).toEqual(['food'])
    expect(topicsOfLevel(topics, 'B1')).toEqual([])
  })
})

describe('countWords', () => {
  it('sums the words of the topics', () => {
    expect(countWords(topicsOfLevel(topics, 'A1'))).toBe(5)
  })
})
