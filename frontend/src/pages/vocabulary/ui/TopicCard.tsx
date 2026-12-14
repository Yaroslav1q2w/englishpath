import type { Level } from '@englishpath/domain'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import type { LevelTopic } from '../model/level-topics'

interface TopicCardProps {
  topic: LevelTopic
  level: Level
}

export function TopicCard({ topic, level }: TopicCardProps) {
  return (
    <Link
      to={paths.topic(level, topic.id)}
      className="group flex h-full flex-col gap-5 rounded-2xl bg-secondary p-6"
    >
      <h3 className="heading text-2xl">{topic.name}</h3>
      <ul lang="en" aria-label="Слова з теми" className="flex flex-wrap gap-2">
        {topic.examples.map((word) => (
          <li
            key={word}
            className="rounded-lg bg-card px-3 py-1.5 font-medium text-sage-strong"
          >
            {word}
          </li>
        ))}
      </ul>
      <p className="mt-auto flex items-center justify-between gap-4 text-sage-strong">
        {plural(topic.wordCount, 'слово', 'слова', 'слів')}
        <ArrowRight
          className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden
        />
      </p>
    </Link>
  )
}
