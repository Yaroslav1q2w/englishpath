import { useState } from 'react'
import { Skeleton } from '@/shared/ui/skeleton'
import { dealFirstRound, dealNextRound } from '../model/card-deck'
import { CardRound } from './CardRound'
import { TopicLoader, type TopicView } from './TopicLoader'

export function CardsPage() {
  return (
    <TopicLoader skeleton={<CardsSkeleton />}>
      {(view) => <Cards key={view.current.level} {...view} />}
    </TopicLoader>
  )
}

function Cards({ topic, current }: TopicView) {
  const [deck, setDeck] = useState(() => dealFirstRound(current.words))

  return (
    <div className="mx-auto flex min-h-dvh max-w-160 flex-col px-4 pb-6 sm:min-h-[min(100dvh,44rem)] sm:px-6">
      <title>{`Картки: ${topic.name}, ${current.level} · EnglishPath`}</title>
      <CardRound
        key={deck.round}
        topic={topic}
        level={current.level}
        deck={deck}
        onNextRound={() => setDeck(dealNextRound)}
      />
    </div>
  )
}

function CardsSkeleton() {
  return (
    <div
      role="status"
      className="mx-auto grid max-w-160 gap-8 px-4 py-6 sm:px-6"
    >
      <span className="sr-only">Завантаження карток…</span>
      <Skeleton className="h-8" />
      <Skeleton className="h-96 rounded-2xl" />
      <Skeleton className="h-12" />
    </div>
  )
}
