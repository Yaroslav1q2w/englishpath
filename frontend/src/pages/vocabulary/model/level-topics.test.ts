import { foodSummary, homeSummary, numbersSummary } from '@/test/topic.fixture'
import { currentTopic, levelProgress, topicsOfLevel } from './level-topics'

const topics = [homeSummary, foodSummary, numbersSummary]

describe('topicsOfLevel', () => {
  it('takes the name and the words of the level', () => {
    expect(topicsOfLevel([foodSummary], 'A2')).toEqual([
      {
        id: 'food',
        name: 'Готуємо і замовляємо',
        wordIds: ['garlic-noun'],
      },
    ])
  })

  it('puts the topics in their order on the level', () => {
    expect(
      topicsOfLevel([numbersSummary, foodSummary, homeSummary], 'A1').map(
        ({ id }) => id,
      ),
    ).toEqual(['home', 'food', 'numbers'])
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

describe('currentTopic', () => {
  const a1 = topicsOfLevel(topics, 'A1')

  it('is the unfinished topic of the latest known word', () => {
    expect(currentTopic(a1, new Set(['bed-noun', 'apple-noun']))?.id).toBe(
      'food',
    )
  })

  it('is none before the level is started', () => {
    expect(currentTopic(a1, new Set())).toBeUndefined()
  })

  it('is none when every topic is passed', () => {
    const known = new Set(a1.flatMap(({ wordIds }) => wordIds))

    expect(currentTopic(a1, known)).toBeUndefined()
  })
})
