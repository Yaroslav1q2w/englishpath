import type { TopicWord } from '@englishpath/domain'
import { SpeakButton } from '@/shared/ui/speak-button'
import { WordNote } from '@/shared/ui/word-note'

interface WordCardProps {
  word: TopicWord
  isRevealed: boolean
  cardsBehind: number
}

export function WordCard({ word, isRevealed, cardsBehind }: WordCardProps) {
  return (
    <div className="relative isolate my-auto pb-4">
      {cardsBehind > 1 && (
        <div className="absolute inset-x-6 bottom-0 -z-10 h-16 rounded-lg border bg-card" />
      )}
      {cardsBehind > 0 && (
        <div className="absolute inset-x-3 bottom-2 -z-10 h-16 rounded-lg border bg-card" />
      )}
      <article
        key={word.id}
        aria-live="polite"
        className="grid min-h-96 animate-card-in grid-rows-[1fr_auto] rounded-lg border bg-card p-6 shadow-sm sm:p-8"
      >
        <div className="grid content-center gap-5" lang="en">
          <div className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <h2 className="font-serif text-5xl">{word.word}</h2>
              <p className="text-lg text-muted-foreground">{word.ipa}</p>
            </div>
            <SpeakButton text={word.word} />
          </div>
          <p className="font-serif text-xl italic">{word.example.en}</p>
        </div>
        {/* The height is reserved, so the card doesn't jump when the translation appears. */}
        <div className="grid min-h-28 content-start gap-1 border-t pt-5">
          {isRevealed ? (
            <>
              <p className="text-xl font-semibold">{word.translation}</p>
              <p className="text-muted-foreground">{word.example.uk}</p>
              {word.note && <WordNote note={word.note} className="mt-3" />}
            </>
          ) : (
            <p className="text-muted-foreground">Згадай переклад</p>
          )}
        </div>
      </article>
    </div>
  )
}
