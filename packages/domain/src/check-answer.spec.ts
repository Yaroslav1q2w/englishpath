import { checkAnswer, correctAnswer, normalizeText } from './check-answer.js'
import type { Answer, Task } from './task.js'

const question: Task = {
  type: 'reading_question',
  id: 'q1',
  question: 'Where does she work?',
  options: [
    { id: 'a', text: 'At home' },
    { id: 'b', text: 'In an office' },
  ],
  answer: 'b',
}
const translation: Task = {
  type: 'choose_translation',
  id: 'e1',
  wordId: 'busy-adj',
  options: [
    { id: 'a', text: 'вільний' },
    { id: 'b', text: 'зайнятий' },
  ],
  answer: 'b',
}
const pairs: Task = {
  type: 'match_pairs',
  id: 'e2',
  wordIds: ['cook-verb', 'relax-verb', 'busy-adj'],
}
const gap: Task = {
  type: 'fill_gap',
  id: 'e3',
  sentence: 'He ___ dinner.',
  accepted: ["doesn't cook", 'does not cook'],
}
const sentence: Task = {
  type: 'build_sentence',
  id: 'e4',
  uk: 'У вільний час я готую.',
  answer: 'In my free time I cook',
  alternatives: ['I cook in my free time'],
}

describe('normalizeText', () => {
  it.each([
    ['case', 'WORKS', 'works'],
    ['spaces around and inside', '  is   working ', 'is working'],
    ['punctuation at the end', 'She works here. ', 'she works here'],
    ['several marks at the end', 'Really?!', 'really'],
    ['a typographic apostrophe', 'doesn’t', "doesn't"],
    ['a Ukrainian apostrophe', 'doesnʼt', "doesn't"],
    ['everything at once', ' Doesn’t  COOK . ', "doesn't cook"],
  ])('ignores %s', (_, text, expected) => {
    expect(normalizeText(text)).toBe(expected)
  })

  it('keeps apostrophes and punctuation inside the text', () => {
    expect(normalizeText("No, it's 7.30")).toBe("no, it's 7.30")
  })
})

describe('checkAnswer', () => {
  it.each([question, translation])('$type: only the right option', (task) => {
    const answer = (optionId: string) =>
      ({ type: task.type, optionId }) as Answer

    expect(checkAnswer(task, answer('b'))).toBe(true)
    expect(checkAnswer(task, answer('a'))).toBe(false)
  })

  it('match_pairs: correct when every word has its own translation', () => {
    const answer: Answer = {
      type: 'match_pairs',
      pairs: {
        'cook-verb': 'cook-verb',
        'relax-verb': 'relax-verb',
        'busy-adj': 'busy-adj',
      },
    }

    expect(checkAnswer(pairs, answer)).toBe(true)
  })

  it.each([
    [
      'wrong',
      {
        'cook-verb': 'relax-verb',
        'relax-verb': 'cook-verb',
        'busy-adj': 'busy-adj',
      },
    ],
    ['missing', { 'cook-verb': 'cook-verb', 'relax-verb': 'relax-verb' }],
  ])('match_pairs: not correct when a pair is %s', (_, value) => {
    expect(checkAnswer(pairs, { type: 'match_pairs', pairs: value })).toBe(
      false,
    )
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
    ['In my free time I cook', true],
    ['I cook in my free time', true],
    ['My free time I cook in', false],
    ['In my free time I', false],
  ])('build_sentence: "%s" -> %s', (text, expected) => {
    const answer: Answer = { type: 'build_sentence', words: text.split(' ') }

    expect(checkAnswer(sentence, answer)).toBe(expected)
  })

  it('is not correct when the answer has another type than the task', () => {
    expect(
      checkAnswer(gap, { type: 'choose_translation', optionId: 'b' }),
    ).toBe(false)
  })
})

describe('correctAnswer', () => {
  it.each([question, translation, pairs, gap, sentence])(
    '$type: the shown answer passes the check',
    (task) => {
      expect(checkAnswer(task, correctAnswer(task))).toBe(true)
    },
  )
})
