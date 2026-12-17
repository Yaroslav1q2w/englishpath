import { useEffect, useRef } from 'react'
import {
  type TopicLevel,
  type TopicWord,
  countKnown,
} from '@englishpath/domain'
import { Link } from 'react-router'
import { KnownWordsBar, useKnownWords } from '@/entities/word-progress'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { SpeakButton } from '@/shared/ui/speak-button'
import { ROUND_SIZE } from '../model/card-deck'

interface RoundSummaryProps {
  total: number
  repeated: TopicWord[]
  level: TopicLevel
  left: number
  topicPath: string
  onNextRound: () => void
}

export function RoundSummary({
  total,
  repeated,
  level,
  left,
  topicPath,
  onNextRound,
}: RoundSummaryProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const known = countKnown(
    level.words.map(({ id }) => id),
    useKnownWords(),
  )

  useEffect(() => {
    // The button that had the focus is gone, so the result is read out instead.
    headingRef.current?.focus()
  }, [])

  return (
    <>
      <div className="my-auto grid gap-8">
        <div className="grid gap-2">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="heading text-4xl outline-none"
          >
            {wordCount(total)} пройдено
          </h1>
          <p className="text-lg">
            {repeated.length === 0
              ? 'Усі слова відомі з першого разу.'
              : `З першого разу — ${total - repeated.length} з ${total}.`}
          </p>
        </div>
        <section className="grid gap-3 border-t-2 border-foreground pt-5">
          <h2 className="heading text-xl">
            {known === level.words.length
              ? `Тему «${level.name}» пройдено`
              : `Тема «${level.name}»`}
          </h2>
          <KnownWordsBar known={known} total={level.words.length} />
        </section>
        {repeated.length > 0 && (
          <section className="grid gap-3">
            <h2 className="heading text-xl">Варто повторити</h2>
            <ul className="border-b">
              {repeated.map((word) => (
                <li
                  key={word.id}
                  className="flex items-center gap-4 border-t py-3"
                >
                  <SpeakButton text={word.word} />
                  <p lang="en" className="font-serif text-lg font-semibold">
                    {word.word}
                  </p>
                  <p className="ml-auto text-right text-sage-strong">
                    {word.translation}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="grid gap-2">
        <Button className="w-full" onClick={onNextRound}>
          {left > 0
            ? `Ще ${wordCount(Math.min(left, ROUND_SIZE))}`
            : 'Почати спочатку'}
        </Button>
        <Button asChild variant="ghost">
          <Link to={topicPath}>До теми</Link>
        </Button>
      </div>
    </>
  )
}

function wordCount(count: number): string {
  return plural(count, 'слово', 'слова', 'слів')
}
