import type { Answer, PublicTask } from '@englishpath/domain'

export function emptyAnswer(task: PublicTask): Answer {
  switch (task.type) {
    case 'reading_question':
    case 'choose_translation':
      return { type: task.type, optionId: '' }
    case 'match_pairs':
      return { type: task.type, pairs: {} }
    case 'fill_gap':
      return { type: task.type, text: '' }
    case 'build_sentence':
      return { type: task.type, words: [] }
  }
}

export function isAnswerComplete(task: PublicTask, answer: Answer): boolean {
  switch (answer.type) {
    case 'reading_question':
    case 'choose_translation':
      return answer.optionId !== ''
    case 'match_pairs':
      return (
        task.type === 'match_pairs' &&
        task.wordIds.every((wordId) => wordId in answer.pairs)
      )
    case 'fill_gap':
      return answer.text.trim() !== ''
    case 'build_sentence':
      return (
        task.type === 'build_sentence' &&
        answer.words.length === task.words.length
      )
  }
}
