import { checkAnswer, correctAnswer, normalizeText } from './check-answer.js'
import type { Answer, Task } from './task.js'

const choose: Task = {
  type: 'choose',
  prompt: 'She ___ glasses.',
  options: [
    { id: 'a', text: 'wear' },
    { id: 'b', text: 'wears' },
  ],
  answer: 'b',
}
const trueFalse: Task = {
  type: 'true_false',
  statement: 'Max is tall.',
  answer: false,
}
const match: Task = { type: 'match', left: 'tall', right: 'високий' }
const gap: Task = {
  type: 'fill_gap',
  sentence: 'He ___ dinner.',
  accepted: ["doesn't cook"],
}
const write: Task = {
  type: 'write_sentence',
  prompt: 'Вона не знає його.',
  accepted: ["She doesn't know him.", "She doesn't know him, does she?"],
}
const build: Task = {
  type: 'build_sentence',
  uk: 'У вільний час я готую.',
  answer: 'In my free time I cook',
  alternatives: ['I cook in my free time'],
}
const order: Task = {
  type: 'order',
  lines: ['Hi!', 'Hello! How are you?', "I'm fine."],
}
const categorize: Task = {
  type: 'categorize',
  text: 'polite',
  group: 'character',
}
const personal: Task = {
  type: 'personal',
  prompt: 'Який характер у твого друга?',
  starter: 'My friend is …',
  sample: 'My friend is very friendly.',
}

describe('normalizeText', () => {
  it.each([
    ['case', 'WORKS', 'works'],
    ['spaces around and inside', '  is   working ', 'is working'],
    ['punctuation', 'Yes, she works here. ', 'yes she works here'],
    ['several marks at the end', 'Really?!', 'really'],
    ['a dash between words', 'No — it’s straight', 'no it is straight'],
    ['a typographic apostrophe', 'I’ll go', 'i will go'],
    ['a Ukrainian apostrophe', 'doesnʼt', 'does not'],
    ['everything at once', ' Doesn’t  COOK . ', 'does not cook'],
  ])('ignores %s', (_, text, expected) => {
    expect(normalizeText(text)).toBe(expected)
  })

  it.each([
    ["don't", 'do not'],
    ["isn't", 'is not'],
    ["can't", 'cannot'],
    ['can not', 'cannot'],
    ["won't", 'will not'],
    ["I'm", 'i am'],
    ["they're", 'they are'],
    ["we've", 'we have'],
  ])('treats "%s" as "%s"', (short, full) => {
    expect(normalizeText(short)).toBe(normalizeText(full))
  })

  it("expands 's after a pronoun, but not after a name", () => {
    expect(normalizeText("She's Tom's sister")).toBe("she is tom's sister")
  })

  it('keeps hyphens inside words', () => {
    expect(normalizeText('hard-working')).toBe('hard-working')
  })
})

describe('checkAnswer', () => {
  it('choose: only the right option', () => {
    expect(checkAnswer(choose, { type: 'choose', optionId: 'b' })).toBe(true)
    expect(checkAnswer(choose, { type: 'choose', optionId: 'a' })).toBe(false)
  })

  it('true_false: only the right value', () => {
    expect(checkAnswer(trueFalse, { type: 'true_false', value: false })).toBe(
      true,
    )
    expect(checkAnswer(trueFalse, { type: 'true_false', value: true })).toBe(
      false,
    )
  })

  it('match: only the own right side', () => {
    expect(checkAnswer(match, { type: 'match', right: 'високий' })).toBe(true)
    expect(checkAnswer(match, { type: 'match', right: 'низький' })).toBe(false)
  })

  it.each([
    ["doesn't cook", true],
    ['does not cook', true],
    ['Doesn’t  cook.', true],
    ["don't cook", false],
    ['', false],
    ['.', false],
  ])('fill_gap: "%s" -> %s', (text, expected) => {
    expect(checkAnswer(gap, { type: 'fill_gap', text })).toBe(expected)
  })

  it.each([
    ['She does not know him', true],
    ['she doesn’t know him, does she', true],
    ["She don't know him.", false],
  ])('write_sentence: "%s" -> %s', (text, expected) => {
    expect(checkAnswer(write, { type: 'write_sentence', text })).toBe(expected)
  })

  it.each([
    ['In my free time I cook', true],
    ['I cook in my free time', true],
    ['My free time I cook in', false],
    ['In my free time I', false],
  ])('build_sentence: "%s" -> %s', (text, expected) => {
    const answer: Answer = { type: 'build_sentence', words: text.split(' ') }

    expect(checkAnswer(build, answer)).toBe(expected)
  })

  it.each([
    [['Hi!', 'Hello! How are you?', "I'm fine."], true],
    [['Hello! How are you?', 'Hi!', "I'm fine."], false],
    [['Hi!', 'Hello! How are you?'], false],
  ])('order: %j -> %s', (lines, expected) => {
    expect(checkAnswer(order, { type: 'order', lines })).toBe(expected)
  })

  it('categorize: only the right group', () => {
    const answer = (groupId: string): Answer => ({
      type: 'categorize',
      groupId,
    })

    expect(checkAnswer(categorize, answer('character'))).toBe(true)
    expect(checkAnswer(categorize, answer('appearance'))).toBe(false)
  })

  it.each([
    ['any sentence', 'My friend is a bit lazy.', true],
    ['a single word', 'kind', true],
    ['an empty answer', '   ', false],
    ['only punctuation', '…', false],
  ])('personal: %s -> %s', (_, text, expected) => {
    expect(checkAnswer(personal, { type: 'personal', text })).toBe(expected)
  })

  it('is not correct when the answer has another type than the task', () => {
    expect(
      checkAnswer(gap, { type: 'write_sentence', text: "doesn't cook" }),
    ).toBe(false)
  })
})

describe('correctAnswer', () => {
  it.each([
    choose,
    trueFalse,
    match,
    gap,
    write,
    build,
    order,
    categorize,
    personal,
  ])('$type: the shown answer passes the check', (task) => {
    expect(checkAnswer(task, correctAnswer(task))).toBe(true)
  })

  it('personal: shows the sample', () => {
    expect(correctAnswer(personal)).toEqual({
      type: 'personal',
      text: 'My friend is very friendly.',
    })
  })
})
