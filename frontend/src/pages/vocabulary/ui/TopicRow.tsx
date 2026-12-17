import {
  type Level,
  type TopicStatus,
  countKnown,
  topicStatus,
} from '@englishpath/domain'
import { cn } from 'cn'
import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Progress } from '@/shared/ui/progress'
import type { LevelTopic } from '../model/level-topics'

const MARKER_STYLE: Record<TopicStatus, string> = {
  passed: 'bg-sage text-foreground',
  started: 'border-2 border-primary',
  new: 'text-sage-strong',
}

interface TopicRowProps {
  topic: LevelTopic
  level: Level
  number: number
  isCurrent: boolean
}

export function TopicRow({ topic, level, number, isCurrent }: TopicRowProps) {
  const knownWords = useKnownWords()
  const total = topic.wordIds.length
  const known = countKnown(topic.wordIds, knownWords)
  const status = topicStatus(topic.wordIds, knownWords)

  return (
    <Link
      to={paths.topic(level, topic.id)}
      className="group grid grid-cols-[2.25rem_1fr] items-center gap-x-4 border-b py-4 sm:gap-x-6 sm:py-5"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-9 place-items-center rounded-full font-serif text-lg font-semibold tabular-nums',
          MARKER_STYLE[status],
        )}
      >
        {status === 'passed' ? <Check className="size-5" /> : number}
      </span>
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-[1fr_5rem_8rem] sm:items-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="heading text-xl decoration-sage decoration-2 underline-offset-4 group-hover:underline">
            {topic.name}
          </h2>
          {isCurrent && (
            <span className="rounded-sm bg-secondary px-2 py-0.5 text-sm font-semibold text-sage-strong">
              Зараз вчиш
            </span>
          )}
        </div>
        <div className="flex gap-x-4 sm:contents">
          <p className="text-sage-strong">
            {plural(total, 'слово', 'слова', 'слів')}
          </p>
          <div className="grid gap-2">
            <p
              className={cn(
                'tabular-nums',
                status === 'new'
                  ? 'text-sage-strong'
                  : 'font-semibold text-foreground',
              )}
            >
              {status === 'new' && 'Не почато'}
              {status === 'started' && `${known} з ${total}`}
              {status === 'passed' && 'Пройдено'}
            </p>
            {status === 'started' && (
              <Progress
                value={(known / total) * 100}
                aria-hidden
                className="hidden sm:block"
              />
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
