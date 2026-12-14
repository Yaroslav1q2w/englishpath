import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { SegmentedLinks } from '@/shared/ui/segmented-links'
import type { TopicView } from './TopicLoader'

export function TopicHeader({ topic, levels, current }: TopicView) {
  return (
    <header className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
      <div className="grid justify-items-start gap-5">
        <Link
          to={paths.words(current.level)}
          className="inline-flex min-h-11 items-center gap-2 font-medium text-sage-strong underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          Теми {current.level}
        </Link>
        <h1 className="heading text-4xl sm:text-6xl">
          {topic.name} <span className="text-sage-strong">{current.level}</span>
        </h1>
        <SegmentedLinks
          label="Рівні теми"
          preventScrollReset
          segments={levels.map(({ level, words }) => ({
            to: paths.topic(level, topic.id),
            label: `${level}, ${wordCount(words.length)}`,
            isCurrent: level === current.level,
            content: (
              <>
                {level}
                <span className="font-sans text-sm font-normal tracking-normal">
                  {words.length}
                </span>
              </>
            ),
          }))}
        />
      </div>
      <div className="grid gap-5 rounded-2xl bg-secondary p-6">
        <div className="grid gap-1">
          <p className="heading text-2xl">{wordCount(current.words.length)}</p>
          <p>
            Картки показують по десять за раз. Невідомі повернуться в кінці
            заняття.
          </p>
        </div>
        <Button asChild>
          <Link to={paths.topicCards(current.level, topic.id)}>
            Вчити слова
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </header>
  )
}

function wordCount(count: number): string {
  return plural(count, 'слово', 'слова', 'слів')
}
