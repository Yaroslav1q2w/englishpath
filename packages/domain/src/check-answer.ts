import type { Answer, Task } from './task.js'

export function normalizeText(text: string): string {
  return text
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[\s.!?…]+$/, '')
    .trim()
    .toLowerCase()
}

export function checkAnswer(task: Task, answer: Answer): boolean {
  switch (task.type) {
    case 'reading_question':
    case 'choose_translation':
      return answer.type === task.type && answer.optionId === task.answer
    case 'match_pairs':
      return (
        answer.type === task.type &&
        task.wordIds.every((wordId) => answer.pairs[wordId] === wordId)
      )
    case 'fill_gap':
      return answer.type === task.type && matches(answer.text, task.accepted)
    case 'build_sentence':
      return (
        answer.type === task.type &&
        matches(answer.words.join(' '), [task.answer, ...task.alternatives])
      )
  }
}

export function correctAnswer(task: Task): Answer {
  switch (task.type) {
    case 'reading_question':
    case 'choose_translation':
      return { type: task.type, optionId: task.answer }
    case 'match_pairs':
      return {
        type: task.type,
        pairs: Object.fromEntries(task.wordIds.map((id) => [id, id])),
      }
    case 'fill_gap':
      return { type: task.type, text: task.accepted[0] }
    case 'build_sentence':
      return { type: task.type, words: sentenceWords(task.answer) }
  }
}

export function sentenceWords(sentence: string): string[] {
  return sentence.trim().split(/\s+/)
}

function matches(text: string, variants: string[]): boolean {
  const normalized = normalizeText(text)
  return variants.some((variant) => normalizeText(variant) === normalized)
}
