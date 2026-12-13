describe('normalizeText', () => {
  it.todo('ignores case')
  it.todo('ignores spaces around the text and repeated spaces inside')
  it.todo('ignores punctuation at the end')
  it.todo('treats typographic and straight apostrophes as the same')
  it.todo('keeps apostrophes and punctuation inside the text')
})

describe('checkAnswer', () => {
  it.todo('reading_question: correct only for the right option')
  it.todo('choose_translation: correct only for the right option')
  it.todo('match_pairs: correct when every word has its own translation')
  it.todo('match_pairs: not correct when one pair is wrong or missing')
  it.todo('fill_gap: accepts any of the accepted texts')
  it.todo('fill_gap: not correct for an empty text')
  it.todo('build_sentence: accepts the answer and its alternatives')
  it.todo('build_sentence: not correct when the word order is wrong')
  it.todo('not correct when the answer has another type than the task')
})
