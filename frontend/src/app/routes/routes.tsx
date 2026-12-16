import type { RouteObject } from 'react-router'
import { Layout } from '@/widgets/layout'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        Component: Layout,
        children: [
          {
            path: '/',
            lazy: async () => ({
              Component: (await import('@/pages/home')).HomePage,
            }),
          },
          {
            path: '/course/:level?',
            lazy: async () => ({
              Component: (await import('@/pages/course-map')).CourseMapPage,
            }),
          },
          {
            path: '/words',
            lazy: async () => ({
              Component: (await import('@/pages/vocabulary')).VocabularyPage,
            }),
          },
          {
            path: '/words/:level',
            lazy: async () => ({
              Component: (await import('@/pages/vocabulary')).LevelPage,
            }),
          },
          {
            path: '/words/:level/:topicId',
            lazy: async () => ({
              Component: (await import('@/pages/word-topic')).TopicPage,
            }),
          },
          {
            path: '*',
            lazy: async () => ({
              Component: (await import('@/pages/not-found')).NotFoundPage,
            }),
          },
        ],
      },
      {
        path: '/words/:level/:topicId/cards',
        lazy: async () => ({
          Component: (await import('@/pages/word-topic')).CardsPage,
        }),
      },
      {
        path: '/lessons/:lessonId/:page?',
        lazy: async () => ({
          Component: (await import('@/pages/lesson')).LessonPage,
        }),
      },
    ],
  },
]
