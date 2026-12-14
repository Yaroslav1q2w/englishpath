import { screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { recordLessonResult } from '@/entities/lesson-progress'
import { useLessonProgressStore } from '@/entities/lesson-progress/model/lesson-progress.store'
import { courseFixture, firstLesson, secondLesson } from '@/test/course.fixture'
import { renderRoutes } from '@/test/render-routes'
import { CourseMapPage } from './CourseMapPage'

const server = setupServer(
  http.get('*/api/lessons', () => HttpResponse.json(courseFixture)),
)

const openCourse = (path: string) =>
  renderRoutes([{ path: '/course/:level?', Component: CourseMapPage }], path)

const lessonLink = (title: string) =>
  screen.queryByRole('link', { name: new RegExp(`^${title}`) })

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useLessonProgressStore.setState({ bestPercentByLesson: {} }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('CourseMapPage', () => {
  it('opens the level of the next lesson', async () => {
    const { router } = openCourse('/course')

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/course/a2'),
    )
  })

  it('links only to open lessons', async () => {
    openCourse('/course/a2')

    await screen.findByRole('heading', { name: secondLesson.title })
    expect(lessonLink(firstLesson.title)).toBeVisible()
    expect(lessonLink(secondLesson.title)).not.toBeInTheDocument()
    expect(
      screen.getByText('Відкриється, коли пройдеш попередній урок'),
    ).toBeVisible()
  })

  it('opens the second lesson after the first one is passed', async () => {
    recordLessonResult(firstLesson.id, 85)
    openCourse('/course/a2')

    expect(await screen.findByText('Пройдено · 85%')).toBeVisible()
    expect(lessonLink(secondLesson.title)).toBeVisible()
  })

  it('leads from a level without lessons to the open one', async () => {
    openCourse('/course/b1')

    expect(
      await screen.findByRole('link', { name: 'Перейти до A2' }),
    ).toHaveAttribute('href', '/course/a2')
  })

  it('says that there is no such level', async () => {
    openCourse('/course/c1')

    expect(await screen.findByText('Такого рівня немає')).toBeVisible()
  })
})
