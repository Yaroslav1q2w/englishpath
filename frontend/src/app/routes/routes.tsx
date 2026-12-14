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
            path: '*',
            lazy: async () => ({
              Component: (await import('@/pages/not-found')).NotFoundPage,
            }),
          },
        ],
      },
      {
        path: '/lessons/:lessonId/:step?',
        lazy: async () => ({
          Component: (await import('@/pages/lesson')).LessonPage,
        }),
      },
    ],
  },
]
