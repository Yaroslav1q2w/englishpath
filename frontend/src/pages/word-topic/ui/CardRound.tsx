import { useRef, useState } from 'react'
import type { TopicLevel } from '@englishpath/domain'
import { X } from 'lucide-react'
import { Link } from 'react-router'
import { recordWordAnswer } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'
import { type CardDeck, roundWords, wordsLeft } from '../model/card-deck'
import { markKnown, repeatLater, startRound } from '../model/card-round'
import { RoundSummary } from './RoundSummary'
import { WordCard } from './WordCard'

interface CardRoundProps {
  topicId: string
  level: TopicLevel
  deck: CardDeck
  onNextRound: () => void
}

export function CardRound({
  topicId,
  level,
  deck,
  onNextRound,
}: CardRoundProps) {
  const [round, setRound] = useState(() => startRound(roundWords(deck)))
  const [isRevealed, setIsRevealed] = useState(false)
  const mainButtonRef = useRef<HTMLButtonElement>(null)

  const total = roundWords(deck).length
  const known = total - round.queue.length
  const topicPath = paths.topic(level.level, topicId)

  function answer(isKnown: boolean) {
    recordWordAnswer(round.queue[0].id, isKnown)
    setRound(isKnown ? markKnown : repeatLater)
    setIsRevealed(false)
    mainButtonRef.current?.focus()
  }

  return (
    <>
      <header className="flex items-center gap-2 py-3">
        <Link
          to={topicPath}
          aria-label="Вийти з карток"
          className="-ml-3 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-accent"
        >
          <X className="size-5" aria-hidden />
        </Link>
        <Progress value={(known / total) * 100} aria-hidden />
        <p className="ml-1 shrink-0 text-sm text-muted-foreground tabular-nums">
          <span className="sr-only">Відомі слова: </span>
          {known} з {total}
        </p>
      </header>
      <main className="flex flex-1 flex-col gap-8 pt-4">
        {round.queue.length === 0 ? (
          <RoundSummary
            total={total}
            repeated={round.repeated}
            level={level}
            left={wordsLeft(deck)}
            topicPath={topicPath}
            onNextRound={onNextRound}
          />
        ) : (
          <>
            <h1 className="sr-only">
              Картки: {level.name}, {level.level}
            </h1>
            <WordCard
              word={round.queue[0]}
              isRevealed={isRevealed}
              cardsBehind={round.queue.length - 1}
            />
            <div className="flex gap-3">
              {isRevealed && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => answer(false)}
                >
                  Повторити
                </Button>
              )}
              <Button
                ref={mainButtonRef}
                className="flex-1"
                onClick={() =>
                  isRevealed ? answer(true) : setIsRevealed(true)
                }
              >
                {isRevealed ? 'Знаю' : 'Показати переклад'}
              </Button>
            </div>
          </>
        )}
      </main>
    </>
  )
}
