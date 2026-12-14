import type { Level } from '@englishpath/domain'
import type { PlannedTopic } from '../config/planned-topics'
import type { SectionInfo } from '../config/topic-sections'
import type { LevelTopic } from '../model/level-topics'
import { TopicCard } from './TopicCard'

interface TopicsSectionProps {
  section: SectionInfo
  level: Level
  topics: LevelTopic[]
  planned: PlannedTopic[]
}

export function TopicsSection({
  section,
  level,
  topics,
  planned,
}: TopicsSectionProps) {
  if (topics.length === 0 && planned.length === 0) return null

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
      <div className="grid gap-8">
        {topics.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {topics.map((topic) => (
              <li key={topic.id}>
                <TopicCard topic={topic} level={level} />
              </li>
            ))}
          </ul>
        )}
        {planned.length > 0 && <PlannedTopics topics={planned} />}
      </div>
    </section>
  )
}

function PlannedTopics({ topics }: { topics: PlannedTopic[] }) {
  return (
    <div className="grid gap-4 rounded-2xl border-2 border-dashed p-6">
      <h3 className="text-sm font-medium text-sage-strong">Далі готуємо</h3>
      <ul className="flex flex-wrap gap-x-6 gap-y-3">
        {topics.map(({ id, name }) => (
          <li key={id} className="heading text-xl text-muted-foreground">
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
