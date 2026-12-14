import { topicWord } from '@/test/topic.fixture'
import { markKnown, repeatLater, startRound } from './card-round'

const apple = topicWord('apple', 'A1', 'яблуко')
const bread = topicWord('bread', 'A1', 'хліб')

describe('card round', () => {
  it('removes a known word', () => {
    const round = markKnown(startRound([apple, bread]))

    expect(round.queue).toEqual([bread])
  })

  it('puts a word to repeat at the end of the queue', () => {
    const round = repeatLater(startRound([apple, bread]))

    expect(round.queue).toEqual([bread, apple])
    expect(round.repeated).toEqual([apple])
  })

  it('remembers a word repeated twice only once', () => {
    const round = repeatLater(repeatLater(startRound([apple])))

    expect(round.repeated).toEqual([apple])
  })

  it('is over when every word is known', () => {
    const round = markKnown(markKnown(startRound([apple, bread])))

    expect(round.queue).toEqual([])
  })
})
