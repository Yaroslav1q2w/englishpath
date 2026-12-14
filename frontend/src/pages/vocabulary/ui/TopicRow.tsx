import {
  type Level,
  type TopicStatus,
  countKnown,
  topicStatus,
} from '@englishpath/domain'
import { cn } from 'cn'
import { ArrowRight, Check } from 'lucide-react'
import { Link } from 'react-router'
import { useKnownWords } from '@/entities/word-progress'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { Progress } from '@/shared/ui/progress'
import type { LevelTopic } from '../model/level-topics'

const NODE_STYLE: Record<TopicStatus, string> = {
  passed: 'border-sage bg-sage',
  started: 'border-primary bg-card',
  new: 'bg-card text-muted-foreground',
}

interface TopicRowProps {
  topic: LevelTopic
  level: Level
  number: number
}

export function TopicRow({ topic, level, number }: TopicRowProps) {
  const knownWords = useKnownWords()
  const total = topic.wordIds.length
  const known = countKnown(topic.wordIds, knownWords)
  const status = topicStatus(topic.wordIds, knownWords)

  return (
    <Link
      to={paths.topic(level, topic.id)}
      className="group flex items-center gap-4 border-t py-4 sm:gap-6 sm:py-5"
    >
      <span
        aria-hidden
        className={cn(
          'heading grid size-10 shrink-0 place-items-center rounded-full border-2',
          NODE_STYLE[status],
        )}
      >
        {status === 'passed' ? <Check className="size-5" /> : number}
      </span>
      <div className="grid flex-1 gap-x-6 gap-y-1 sm:grid-cols-[1fr_5rem_8rem] sm:items-center">
        <h3 className="heading text-xl underline-offset-4 group-hover:underline">
          {topic.name}
        </h3>
        <div className="flex gap-x-4 sm:contents">
          <p className="text-muted-foreground">
            {plural(total, 'слово', 'слова', 'слів')}
          </p>
          <div className="grid gap-2">
            <p
              className={cn(
                'tabular-nums',
                status === 'new'
                  ? 'text-muted-foreground'
                  : 'font-semibold text-sage-strong',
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
      <ArrowRight
        className="size-5 shrink-0 text-sage-strong transition-transform duration-150 group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  )
}
