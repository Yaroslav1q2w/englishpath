import { useState } from 'react'
import type { PublicLesson, Word } from '@englishpath/domain'
import { cn } from 'cn'
import { Eye, EyeOff } from 'lucide-react'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { SpeakButton } from '@/shared/ui/speak-button'
import { PART_OF_SPEECH } from '../../lib/text'
import { PageHeader } from './PageHeader'

interface WordsPageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function WordsPage({ lesson, eyebrow }: WordsPageProps) {
  const [isHidden, setIsHidden] = useState(false)
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())

  function toggleHidden() {
    setIsHidden(!isHidden)
    setRevealed(new Set())
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow={eyebrow} title="Нові слова">
        Прослухай кожне слово й прочитай приклад. Потім сховай переклад і
        перевір себе: натисни на картку, щоб побачити відповідь.
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {plural(lesson.newWords.length, 'слово', 'слова', 'слів')}
        </p>
        <Button
          variant="outline"
          aria-pressed={isHidden}
          onClick={toggleHidden}
        >
          {isHidden ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
          {isHidden ? 'Показати переклад' : 'Сховати переклад'}
        </Button>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {lesson.newWords.map((word) => (
          <WordCard
            key={word.id}
            word={word}
            isHidden={isHidden && !revealed.has(word.id)}
            onReveal={() => setRevealed(new Set(revealed).add(word.id))}
          />
        ))}
      </ul>

      {lesson.reviewWords.length > 0 && (
        <section aria-labelledby="review" className="grid gap-3">
          <h2 id="review" className="text-lg">
            Повторення з попередніх уроків
          </h2>
          <ul className="divide-y rounded-xl border bg-card">
            {lesson.reviewWords.map((word) => (
              <li key={word.id} className="flex items-center gap-4 px-5 py-3">
                <SpeakButton text={word.word} />
                <span className="flex-1 font-semibold" lang="en">
                  {word.word}
                </span>
                <span className="text-sage-strong">{word.translation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

interface WordCardProps {
  word: Word
  isHidden: boolean
  onReveal: () => void
}

function WordCard({ word, isHidden, onReveal }: WordCardProps) {
  return (
    <li className="grid content-start gap-3 rounded-xl bg-secondary p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-0.5">
          <p className="text-2xl font-semibold" lang="en">
            {word.word}
          </p>
          <p className="text-sm text-muted-foreground">
            <span lang="en">{word.ipa}</span> ·{' '}
            {PART_OF_SPEECH[word.partOfSpeech]}
          </p>
        </div>
        <SpeakButton text={word.word} className="bg-card" />
      </div>
      {isHidden ? (
        <button
          type="button"
          onClick={onReveal}
          className="w-fit rounded-md text-left text-lg font-semibold text-sage-strong"
        >
          <span aria-hidden className="blur-sm select-none">
            {word.translation}
          </span>
          <span className="sr-only">Показати переклад</span>
        </button>
      ) : (
        <p className="text-lg font-semibold text-sage-strong">
          {word.translation}
        </p>
      )}
      <div className="grid gap-0.5 border-t border-sage/30 pt-3">
        <p lang="en">{word.example.en}</p>
        <p
          className={cn(
            'text-sm text-muted-foreground',
            isHidden && 'invisible',
          )}
        >
          {word.example.uk}
        </p>
      </div>
    </li>
  )
}
