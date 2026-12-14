import { KnownWordsBar } from '@/entities/word-progress'
import { plural } from '@/shared/lib/plural'
import type { LevelProgress } from '../model/level-topics'

export function LevelStats({ progress }: { progress: LevelProgress }) {
  const { topics, passedTopics, words, knownWords } = progress

  if (knownWords === 0) {
    return (
      <div className="flex flex-wrap gap-x-4 text-sage-strong">
        <p>{plural(topics, 'тема', 'теми', 'тем')}</p>
        <p>{plural(words, 'слово', 'слова', 'слів')}</p>
      </div>
    )
  }
  return (
    <div className="grid gap-3 text-sage-strong">
      <p>
        {passedTopics === topics
          ? 'Рівень пройдено'
          : `Пройдено ${passedTopics} з ${plural(topics, 'теми', 'тем', 'тем')}`}
      </p>
      <KnownWordsBar known={knownWords} total={words} />
    </div>
  )
}
