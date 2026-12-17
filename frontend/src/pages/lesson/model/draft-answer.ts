import type { Answer, PublicExerciseSet, PublicItem } from '@englishpath/domain'

// Item id -> answer the user is giving, before the check.
export type Drafts = Record<string, Answer>

export function initialDrafts(set: PublicExerciseSet): Drafts {
  if (set.type !== 'write_sentence' || !set.prefill) return {}
  return Object.fromEntries(
    set.items.map(({ id, prompt }) => [
      id,
      { type: 'write_sentence', text: prompt },
    ]),
  )
}

export function isAnswerComplete(
  set: PublicExerciseSet,
  item: PublicItem,
  answer: Answer | undefined,
): boolean {
  if (!answer || answer.type !== set.type) return false
  switch (answer.type) {
    case 'choose':
      return answer.optionId !== ''
    case 'true_false':
      return true
    case 'match':
      return answer.right !== ''
    case 'fill_gap':
    case 'write_sentence':
    case 'personal':
      return answer.text.trim() !== ''
    case 'build_sentence':
      return 'words' in item && answer.words.length === item.words.length
    case 'order':
      return 'lines' in item && answer.lines.length === item.lines.length
    case 'categorize':
      return answer.groupId !== ''
  }
}

export function countAnswered(set: PublicExerciseSet, drafts: Drafts): number {
  return set.items.filter((item) =>
    isAnswerComplete(set, item, drafts[item.id]),
  ).length
}
