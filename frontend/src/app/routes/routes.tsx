import type { RouteObject } from 'react-router'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        path: '/',
        lazy: async () => ({
          Component: (await import('@/pages/home')).HomePage,
        }),
      },
      {
        path: '/lessons/:lessonId/:step?',
        lazy: async () => ({
          Component: (await import('@/pages/lesson')).LessonPage,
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
]
