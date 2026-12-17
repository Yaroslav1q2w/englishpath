import type { Answer, Task } from './task.js'

// After a name "'s" is left alone: "Tom's" can be "Tom is" or a possessive.
const CONTRACTIONS: [RegExp, string][] = [
  [/\b(he|she|it|that|what|who|where|there|here|how)'s\b/g, '$1 is'],
  [/\bcan't\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'],
  [/'m\b/g, ' am'],
  [/'re\b/g, ' are'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/\bcan not\b/g, 'cannot'],
]

export function normalizeText(text: string): string {
  let normalized = text.toLowerCase().replace(/[’‘ʼ`´]/g, "'")
  for (const [contraction, fullForm] of CONTRACTIONS) {
    normalized = normalized.replace(contraction, fullForm)
  }
  return normalized
    .replace(/[.,!?;:…"“”«»—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function checkAnswer(task: Task, answer: Answer): boolean {
  switch (task.type) {
    case 'choose':
      return answer.type === task.type && answer.optionId === task.answer
    case 'true_false':
      return answer.type === task.type && answer.value === task.answer
    case 'match':
      return answer.type === task.type && matches(answer.right, [task.right])
    case 'fill_gap':
    case 'write_sentence':
      return answer.type === task.type && matches(answer.text, task.accepted)
    case 'build_sentence':
      return (
        answer.type === task.type &&
        matches(answer.words.join(' '), [task.answer, ...task.alternatives])
      )
    case 'order':
      return (
        answer.type === task.type &&
        answer.lines.length === task.lines.length &&
        task.lines.every((line, index) => matches(answer.lines[index], [line]))
      )
    case 'categorize':
      return answer.type === task.type && answer.groupId === task.group
    // An answer about yourself has no right version: any answer counts.
    case 'personal':
      return answer.type === task.type && normalizeText(answer.text) !== ''
  }
}

export function correctAnswer(task: Task): Answer {
  switch (task.type) {
    case 'choose':
      return { type: task.type, optionId: task.answer }
    case 'true_false':
      return { type: task.type, value: task.answer }
    case 'match':
      return { type: task.type, right: task.right }
    case 'fill_gap':
    case 'write_sentence':
      return { type: task.type, text: task.accepted[0] }
    case 'build_sentence':
      return { type: task.type, words: sentenceWords(task.answer) }
    case 'order':
      return { type: task.type, lines: task.lines }
    case 'categorize':
      return { type: task.type, groupId: task.group }
    case 'personal':
      return { type: task.type, text: task.sample }
  }
}

export function sentenceWords(sentence: string): string[] {
  return sentence.trim().split(/\s+/)
}

function matches(text: string, variants: string[]): boolean {
  const normalized = normalizeText(text)
  return variants.some((variant) => normalizeText(variant) === normalized)
}
