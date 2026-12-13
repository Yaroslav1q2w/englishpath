import type {
  Answer,
  PublicLesson,
  PublicTask,
  Word,
} from '@englishpath/domain'

export function lessonWords(lesson: PublicLesson): Map<string, Word> {
  return new Map(
    [...lesson.newWords, ...lesson.reviewWords].map((word) => [word.id, word]),
  )
}

export function taskText(task: PublicTask, words: Map<string, Word>): string {
  switch (task.type) {
    case 'reading_question':
      return task.question
    case 'choose_translation':
      return words.get(task.wordId)?.word ?? task.wordId
    case 'match_pairs':
      return 'Поєднай слова з перекладом'
    case 'fill_gap':
      return task.sentence
    case 'build_sentence':
      return task.uk
  }
}

export function answerText(
  task: PublicTask,
  answer: Answer,
  words: Map<string, Word>,
): string {
  switch (answer.type) {
    case 'reading_question':
    case 'choose_translation': {
      const options = 'options' in task ? task.options : []
      return options.find(({ id }) => id === answer.optionId)?.text ?? ''
    }
    case 'match_pairs':
      return Object.entries(answer.pairs)
        .map(
          ([wordId, pairId]) =>
            `${words.get(wordId)?.word} — ${words.get(pairId)?.translation}`,
        )
        .join('; ')
    case 'fill_gap':
      return answer.text
    case 'build_sentence':
      return answer.words.join(' ')
  }
}
