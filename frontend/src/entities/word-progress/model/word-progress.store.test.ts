import { recordWordAnswer, useWordProgressStore } from './word-progress.store'

const knownWordIds = () => useWordProgressStore.getState().knownWordIds

describe('recordWordAnswer', () => {
  beforeEach(() => {
    useWordProgressStore.setState({ knownWordIds: [] })
  })

  it('remembers a known word once', () => {
    recordWordAnswer('tea-noun', true)
    recordWordAnswer('tea-noun', true)

    expect(knownWordIds()).toEqual(['tea-noun'])
  })

  it('keeps the latest word at the end', () => {
    recordWordAnswer('tea-noun', true)
    recordWordAnswer('egg-noun', true)
    recordWordAnswer('tea-noun', true)

    expect(knownWordIds()).toEqual(['egg-noun', 'tea-noun'])
  })

  it('forgets a word that has to be repeated', () => {
    recordWordAnswer('tea-noun', true)
    recordWordAnswer('tea-noun', false)

    expect(knownWordIds()).toEqual([])
  })
})
