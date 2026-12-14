import type { TopicSection } from '@englishpath/domain'

export interface SectionInfo {
  id: TopicSection
  title: string
  text: string
}

export const TOPIC_SECTIONS: SectionInfo[] = [
  {
    id: 'topics',
    title: 'Теми',
    text: 'Слова про щось одне: їжу, дім чи роботу.',
  },
  {
    id: 'basics',
    title: 'Основа мови',
    text: 'Слова, без яких не скласти речення: хто, де, коли, скільки.',
  },
]
