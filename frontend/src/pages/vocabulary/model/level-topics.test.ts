import { foodSummary, homeSummary, numbersSummary } from '@/test/topic.fixture'
import { levelProgress, topicsOfLevel } from './level-topics'

const topics = [homeSummary, foodSummary, numbersSummary]

describe('topicsOfLevel', () => {
  it('takes the name and the words of the level', () => {
    expect(topicsOfLevel([foodSummary], 'A2')).toEqual([
      {
        id: 'food',
        section: 'topics',
        name: 'Готуємо і замовляємо',
        wordIds: ['garlic-noun'],
      },
    ])
  })

  it('skips the topics without words of the level', () => {
    expect(topicsOfLevel(topics, 'A2').map(({ id }) => id)).toEqual(['food'])
    expect(topicsOfLevel(topics, 'B1')).toEqual([])
  })
})

describe('levelProgress', () => {
  it('counts the words and the passed topics of the level', () => {
    const known = new Set(['bed-noun', 'apple-noun', 'garlic-noun'])

    expect(levelProgress(topicsOfLevel(topics, 'A1'), known)).toEqual({
      topics: 3,
      passedTopics: 1,
      words: 6,
      knownWords: 2,
    })
  })
})
