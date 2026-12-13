import type { PublicTask, Word } from '@englishpath/domain'

interface TaskPromptProps {
  task: PublicTask
  words: Map<string, Word>
}

export function TaskPrompt({ task, words }: TaskPromptProps) {
  switch (task.type) {
    case 'reading_question':
      return (
        <h2 className="text-lg" lang="en">
          {task.question}
        </h2>
      )
    case 'choose_translation':
      return (
        <div className="grid gap-1">
          <p className="text-muted-foreground">Вибери переклад</p>
          <h2 className="text-4xl" lang="en">
            {words.get(task.wordId)?.word}
          </h2>
        </div>
      )
    case 'match_pairs':
      return <h2 className="text-lg">Поєднай слова з перекладом</h2>
    case 'fill_gap':
      return <h2 className="text-lg">Встав пропущене</h2>
    case 'build_sentence':
      return (
        <div className="grid gap-1">
          <p className="text-muted-foreground">Склади речення</p>
          <h2 className="text-2xl">{task.uk}</h2>
        </div>
      )
  }
}
