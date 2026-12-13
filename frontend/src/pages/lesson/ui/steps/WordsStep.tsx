import { useState } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { Button } from '@/shared/ui/button'
import { markWordsSeen, useSession } from '../../model/lesson-session.store'
import { StepCounter } from '../StepCounter'

interface WordsStepProps {
  lesson: PublicLesson
  onDone: () => void
}

export function WordsStep({ lesson, onDone }: WordsStepProps) {
  const { viewedSteps, wordsSeen } = useSession(lesson.id)
  const lastIndex = lesson.newWords.length - 1
  const [index, setIndex] = useState(() =>
    viewedSteps.includes('words') ? 0 : Math.min(wordsSeen, lastIndex),
  )
  const [isRevealed, setIsRevealed] = useState(false)
  const word = lesson.newWords[index]

  function showCard(nextIndex: number) {
    setIndex(nextIndex)
    setIsRevealed(false)
  }

  function handleMainAction() {
    if (!isRevealed) {
      setIsRevealed(true)
      return
    }
    markWordsSeen(lesson.id, index + 1)
    if (index === lastIndex) {
      onDone()
    } else {
      showCard(index + 1)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="sr-only">Нові слова</h1>
      <StepCounter
        label="Картка"
        current={index + 1}
        total={lesson.newWords.length}
      />
      <article
        aria-live="polite"
        className="my-auto grid min-h-72 content-center gap-4 rounded-lg bg-secondary p-6"
      >
        <div className="grid gap-1" lang="en">
          <h2 className="text-4xl">{word.word}</h2>
          <p className="text-muted-foreground">{word.ipa}</p>
        </div>
        <p className="text-lg" lang="en">
          {word.example.en}
        </p>
        {/* The place is reserved, so the card doesn't jump when the translation appears. */}
        <div
          className={
            isRevealed
              ? 'grid gap-1 border-t border-sage/40 pt-4'
              : 'invisible grid gap-1 border-t pt-4'
          }
        >
          <p className="text-lg font-semibold text-sage-strong">
            {word.translation}
          </p>
          <p className="text-muted-foreground">{word.example.uk}</p>
        </div>
      </article>
      <div className="grid gap-2">
        <Button className="w-full" onClick={handleMainAction}>
          {isRevealed ? 'Далі' : 'Показати переклад'}
        </Button>
        <Button
          variant="ghost"
          className={index === 0 ? 'invisible' : undefined}
          onClick={() => showCard(index - 1)}
        >
          Попереднє слово
        </Button>
      </div>
    </div>
  )
}
