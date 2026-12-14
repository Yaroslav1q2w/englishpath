import type { TopicSection } from '@englishpath/domain'

export interface PlannedTopic {
  id: string
  name: string
  section: TopicSection
}

export const PLANNED_TOPICS: PlannedTopic[] = [
  { id: 'home', name: 'Дім', section: 'topics' },
  { id: 'clothes', name: 'Одяг', section: 'topics' },
  { id: 'family', name: 'Сім’я і друзі', section: 'topics' },
  { id: 'travel', name: 'Подорожі', section: 'topics' },
  { id: 'work', name: 'Робота', section: 'topics' },
  { id: 'education', name: 'Навчання', section: 'topics' },
  { id: 'health', name: 'Здоров’я', section: 'topics' },
  { id: 'nature', name: 'Погода і природа', section: 'topics' },
  { id: 'city', name: 'Місто', section: 'topics' },
  { id: 'free-time', name: 'Вільний час', section: 'topics' },
  { id: 'shopping', name: 'Покупки', section: 'topics' },
  { id: 'feelings', name: 'Характер і почуття', section: 'topics' },
  { id: 'frequency', name: 'Як часто', section: 'basics' },
  { id: 'time', name: 'Коли', section: 'basics' },
  { id: 'place', name: 'Де і куди', section: 'basics' },
  { id: 'degree', name: 'Наскільки', section: 'basics' },
  { id: 'linking', name: 'Як з’єднати думки', section: 'basics' },
  { id: 'people', name: 'Хто і чий', section: 'basics' },
  { id: 'numbers', name: 'Числа', section: 'basics' },
]
