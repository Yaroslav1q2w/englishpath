import { useState } from 'react'
import type { PublicLesson, Word } from '@englishpath/domain'
import { cn } from 'cn'
import { Eye, EyeOff } from 'lucide-react'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { SpeakButton } from '@/shared/ui/speak-button'
import { WordNote } from '@/shared/ui/word-note'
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
        перевір себе: натисни на розмитий переклад, щоб побачити відповідь.
      </PageHeader>

      <div className="grid">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground pb-3">
          <p className="font-semibold">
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
        <ul className="divide-y border-b">
          {lesson.newWords.map((word) => (
            <WordEntry
              key={word.id}
              word={word}
              isHidden={isHidden && !revealed.has(word.id)}
              onReveal={() => setRevealed(new Set(revealed).add(word.id))}
            />
          ))}
        </ul>
      </div>

      {lesson.reviewWords.length > 0 && (
        <section aria-labelledby="review" className="grid gap-3">
          <h2 id="review" className="heading text-xl">
            Повторення з попередніх уроків
          </h2>
          <ul className="divide-y border-y">
            {lesson.reviewWords.map((word) => (
              <li key={word.id} className="flex items-center gap-4 py-2">
                <SpeakButton text={word.word} />
                <span
                  className="flex-1 font-serif text-lg font-semibold"
                  lang="en"
                >
                  {word.word}
                </span>
                <span>{word.translation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

interface WordEntryProps {
  word: Word
  isHidden: boolean
  onReveal: () => void
}

function WordEntry({ word, isHidden, onReveal }: WordEntryProps) {
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 py-5 sm:grid-cols-[minmax(0,13rem)_1fr_auto] sm:gap-x-8">
      <div className="grid content-start gap-1">
        <p className="font-serif text-2xl font-semibold" lang="en">
          {word.word}
        </p>
        <p className="text-sm text-muted-foreground">
          <span lang="en">{word.ipa}</span> ·{' '}
          <i>{PART_OF_SPEECH[word.partOfSpeech]}</i>
        </p>
      </div>
      <SpeakButton text={word.word} className="sm:order-last" />
      <div className="col-span-2 grid content-start gap-1.5 sm:col-span-1">
        {isHidden ? (
          <button
            type="button"
            onClick={onReveal}
            className="w-fit rounded-sm text-left text-lg font-semibold"
          >
            <span aria-hidden className="blur-sm select-none">
              {word.translation}
            </span>
            <span className="sr-only">Показати переклад</span>
          </button>
        ) : (
          <p className="text-lg font-semibold">{word.translation}</p>
        )}
        <p className="font-serif italic" lang="en">
          {word.example.en}
        </p>
        <p
          className={cn(
            'text-sm text-muted-foreground',
            isHidden && 'invisible',
          )}
        >
          {word.example.uk}
        </p>
        {word.note && (
          <WordNote
            note={word.note}
            className={cn('mt-1', isHidden && 'invisible')}
          />
        )}
      </div>
    </li>
  )
}
