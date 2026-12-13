export const paths = {
  home: '/',
  lesson: (lessonId: string, step?: string) =>
    step ? `/lessons/${lessonId}/${step}` : `/lessons/${lessonId}`,
}
