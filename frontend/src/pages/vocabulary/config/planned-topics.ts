import type { TopicSection } from '@englishpath/domain'

export interface PlannedTopic {
  id: string
  name: string
  section: TopicSection
}

export const PLANNED_TOPICS: PlannedTopic[] = [
  { id: 'frequency', name: 'Як часто', section: 'basics' },
  { id: 'time', name: 'Коли', section: 'basics' },
  { id: 'place', name: 'Де і куди', section: 'basics' },
  { id: 'degree', name: 'Наскільки', section: 'basics' },
  { id: 'linking', name: 'Як з’єднати думки', section: 'basics' },
  { id: 'people', name: 'Хто і чий', section: 'basics' },
  { id: 'numbers', name: 'Числа', section: 'basics' },
]
