import type { TopicWord } from '@englishpath/domain'
import { SpeakButton } from '@/shared/ui/speak-button'

interface WordCardProps {
  word: TopicWord
  isRevealed: boolean
  cardsBehind: number
}

export function WordCard({ word, isRevealed, cardsBehind }: WordCardProps) {
  return (
    <div className="relative isolate my-auto pb-4">
      {cardsBehind > 1 && (
        <div className="absolute inset-x-6 bottom-0 -z-10 h-16 rounded-2xl border border-sage/40 bg-background" />
      )}
      {cardsBehind > 0 && (
        <div className="absolute inset-x-3 bottom-2 -z-10 h-16 rounded-2xl border border-sage/40 bg-background" />
      )}
      <article
        key={word.id}
        aria-live="polite"
        className="grid min-h-96 animate-card-in grid-rows-[1fr_auto] rounded-2xl bg-secondary p-6 sm:p-8"
      >
        <div className="grid content-center gap-5" lang="en">
          <div className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <h2 className="text-4xl">{word.word}</h2>
              <p className="text-lg text-muted-foreground">{word.ipa}</p>
            </div>
            <SpeakButton text={word.word} className="bg-card" />
          </div>
          <p className="text-lg">{word.example.en}</p>
        </div>
        {/* The height is reserved, so the card doesn't jump when the translation appears. */}
        <div className="grid min-h-28 content-start gap-1 border-t border-sage/40 pt-5">
          {isRevealed ? (
            <>
              <p className="text-lg font-semibold text-sage-strong">
                {word.translation}
              </p>
              <p className="text-muted-foreground">{word.example.uk}</p>
            </>
          ) : (
            <p className="text-muted-foreground">Згадай переклад</p>
          )}
        </div>
      </article>
    </div>
  )
}
