import type { Answer, PublicTask, Word } from '@englishpath/domain'
import type { TaskResult } from '../../model/lesson-session.store'
import { BuildSentenceTask } from './BuildSentenceTask'
import { ChoiceTask } from './ChoiceTask'
import { FillGapTask } from './FillGapTask'
import { MatchPairsTask } from './MatchPairsTask'

interface TaskBodyProps {
  task: PublicTask
  words: Map<string, Word>
  answer: Answer
  result: TaskResult | undefined
  disabled: boolean
  onChange: (answer: Answer) => void
}

export function TaskBody({
  task,
  words,
  answer,
  result,
  disabled,
  onChange,
}: TaskBodyProps) {
  switch (task.type) {
    case 'reading_question':
    case 'choose_translation': {
      if (answer.type !== task.type) return null
      const { type } = task
      const correctAnswer = result?.correctAnswer
      return (
        <ChoiceTask
          label={type === 'reading_question' ? task.question : 'Переклад'}
          options={task.options}
          lang={type === 'reading_question' ? 'en' : 'uk'}
          selectedId={answer.optionId}
          correctId={
            correctAnswer?.type === type ? correctAnswer.optionId : undefined
          }
          disabled={disabled}
          onSelect={(optionId) => onChange({ type, optionId })}
        />
      )
    }
    case 'match_pairs':
      if (answer.type !== task.type) return null
      return (
        <MatchPairsTask
          words={task.wordIds.flatMap((id) => words.get(id) ?? [])}
          pairs={answer.pairs}
          isChecked={result !== undefined}
          disabled={disabled}
          onChange={(pairs) => onChange({ type: 'match_pairs', pairs })}
        />
      )
    case 'fill_gap':
      if (answer.type !== task.type) return null
      return (
        <FillGapTask
          sentence={task.sentence}
          hint={task.hint}
          text={answer.text}
          correct={result?.correct}
          disabled={disabled}
          onChange={(text) => onChange({ type: 'fill_gap', text })}
        />
      )
    case 'build_sentence':
      if (answer.type !== task.type) return null
      return (
        <BuildSentenceTask
          bank={task.words}
          words={answer.words}
          correct={result?.correct}
          disabled={disabled}
          onChange={(next) => onChange({ type: 'build_sentence', words: next })}
        />
      )
  }
}
