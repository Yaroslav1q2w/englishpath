export const HOME_SECTIONS = {
  levels: 'levels',
  lesson: 'lesson',
  pace: 'pace',
} as const

export const paths = {
  home: '/',
  homeSection: (section: keyof typeof HOME_SECTIONS) =>
    `/#${HOME_SECTIONS[section]}`,
  course: (level?: string) =>
    level ? `/course/${level.toLowerCase()}` : '/course',
  lesson: (lessonId: string, page?: string) =>
    page ? `/lessons/${lessonId}/${page}` : `/lessons/${lessonId}`,
  words: (level?: string) =>
    level ? `/words/${level.toLowerCase()}` : '/words',
  topic: (level: string, topicId: string) =>
    `/words/${level.toLowerCase()}/${topicId}`,
  topicCards: (level: string, topicId: string) =>
    `/words/${level.toLowerCase()}/${topicId}/cards`,
}
