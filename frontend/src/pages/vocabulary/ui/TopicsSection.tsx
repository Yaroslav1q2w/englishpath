import type { Level } from '@englishpath/domain'
import type { SectionInfo } from '../config/topic-sections'
import type { LevelTopic } from '../model/level-topics'
import { TopicRow } from './TopicRow'

interface TopicsSectionProps {
  section: SectionInfo
  level: Level
  topics: LevelTopic[]
}

export function TopicsSection({ section, level, topics }: TopicsSectionProps) {
  if (topics.length === 0) return null

  const titleId = `section-${section.id}`
  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-6 border-t pt-10 lg:grid-cols-[16rem_1fr] lg:gap-8 lg:pt-14"
    >
      <div className="grid content-start gap-2 self-start lg:sticky lg:top-24">
        <h2 id={titleId} className="heading text-3xl">
          {section.title}
        </h2>
        <p className="text-muted-foreground">{section.text}</p>
      </div>
      <ol className="border-b">
        {topics.map((topic, index) => (
          <li key={topic.id}>
            <TopicRow topic={topic} level={level} number={index + 1} />
          </li>
        ))}
      </ol>
    </section>
  )
}
