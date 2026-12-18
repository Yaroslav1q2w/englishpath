import type { Level, WordTopic } from '@englishpath/domain'
import { checkTopicOrder, positionOf } from './topic-order.js'

function topic(id: string, ...levels: Level[]): WordTopic {
  return {
    id,
    names: Object.fromEntries(levels.map((level) => [level, id])),
    words: [],
  }
}

const topics = [topic('food', 'A1', 'A2'), topic('colours', 'A1')]

describe('checkTopicOrder', () => {
  it('accepts every topic of a level listed once', () => {
    expect(
      checkTopicOrder(topics, { A1: ['colours', 'food'], A2: ['food'] }),
    ).toEqual([])
  })

  it('reports a topic the level does not list', () => {
    expect(checkTopicOrder(topics, { A1: ['colours', 'food'] })).toEqual([
      'A2 order: topic "food" is missing',
    ])
  })

  it('reports a topic listed twice', () => {
    expect(
      checkTopicOrder(topics, {
        A1: ['food', 'colours', 'food'],
        A2: ['food'],
      }),
    ).toEqual(['A1 order: topic "food" is listed twice'])
  })

  it('reports a topic that has no words on the level', () => {
    expect(
      checkTopicOrder(topics, {
        A1: ['colours', 'food'],
        A2: ['food', 'colours', 'sport'],
      }),
    ).toEqual([
      'A2 order: topic "colours" is not on this level',
      'A2 order: topic "sport" is not on this level',
    ])
  })
})

describe('positionOf', () => {
  it('counts from 1 within the level', () => {
    const order = { A1: ['colours', 'food'], A2: ['food'] }

    expect(positionOf(order, 'A1', 'food')).toBe(2)
    expect(positionOf(order, 'A2', 'food')).toBe(1)
  })
})
