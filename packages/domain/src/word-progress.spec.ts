import { countKnown, nextTopic, topicStatus } from './word-progress.js'

const family = { id: 'family', wordIds: ['son-noun', 'aunt-noun'] }
const home = { id: 'home', wordIds: ['bed-noun', 'key-noun'] }
const food = { id: 'food', wordIds: ['tea-noun', 'egg-noun'] }
const topics = [family, home, food]

const known = (...wordIds: string[]) => new Set(wordIds)

describe('countKnown', () => {
  it('counts only the words of the topic', () => {
    expect(countKnown(home.wordIds, known('bed-noun', 'tea-noun'))).toBe(1)
  })
})

describe('topicStatus', () => {
  it.each([
    ['new', known('tea-noun')],
    ['started', known('bed-noun')],
    ['passed', known('bed-noun', 'key-noun')],
  ])('is "%s"', (status, knownWords) => {
    expect(topicStatus(home.wordIds, knownWords)).toBe(status)
  })
})

describe('nextTopic', () => {
  it('is the first topic at the beginning', () => {
    expect(nextTopic(topics, known())).toBe(family)
  })

  it('is the topic of the last learned word', () => {
    expect(nextTopic(topics, known('son-noun', 'tea-noun'))).toBe(food)
  })

  it('skips the passed topics', () => {
    const words = known('bed-noun', 'tea-noun', 'egg-noun')

    expect(nextTopic(topics, words)).toBe(home)
  })

  it('is the first unfinished topic when the started ones are passed', () => {
    expect(nextTopic(topics, known('son-noun', 'aunt-noun'))).toBe(home)
  })

  it('is absent when everything is passed', () => {
    const everyWord = topics.flatMap(({ wordIds }) => wordIds)

    expect(nextTopic(topics, known(...everyWord))).toBeUndefined()
  })
})
