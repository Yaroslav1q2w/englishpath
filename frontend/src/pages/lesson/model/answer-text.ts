import type {
  Answer,
  PublicExerciseSet,
  PublicLesson,
  Word,
} from '@englishpath/domain'

export function lessonWords(lesson: PublicLesson): Map<string, Word> {
  return new Map(
    [...lesson.newWords, ...lesson.reviewWords].map((word) => [word.id, word]),
  )
}

export function answerText(
  set: PublicExerciseSet,
  itemId: string,
  answer: Answer,
): string {
  switch (answer.type) {
    case 'choose': {
      const item =
        set.type === 'choose'
          ? set.items.find(({ id }) => id === itemId)
          : undefined
      return item?.options.find(({ id }) => id === answer.optionId)?.text ?? ''
    }
    case 'true_false':
      return answer.value ? 'Правда' : 'Неправда'
    case 'match':
      return answer.right
    case 'fill_gap':
    case 'write_sentence':
    case 'personal':
      return answer.text
    case 'build_sentence':
      return answer.words.join(' ')
    case 'order':
      return answer.lines.join(' → ')
    case 'categorize': {
      const groups = set.type === 'categorize' ? set.groups : []
      return groups.find(({ id }) => id === answer.groupId)?.title ?? ''
    }
  }
}
