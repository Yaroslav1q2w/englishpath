import { screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { recordLessonResult } from '@/entities/lesson-progress'
import { useLessonProgressStore } from '@/entities/lesson-progress/model/lesson-progress.store'
import { courseFixture, firstLesson, secondLesson } from '@/test/course.fixture'
import { renderRoutes } from '@/test/render-routes'
import { HomePage } from './HomePage'

const server = setupServer(
  http.get('*/api/lessons', () => HttpResponse.json(courseFixture)),
)

const openHome = () => renderRoutes([{ path: '/', Component: HomePage }], '/')

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useLessonProgressStore.setState({ bestPercentByLesson: {} }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('HomePage', () => {
  it('offers a new user the first lesson', async () => {
    openHome()

    expect(
      await screen.findByRole('heading', { name: firstLesson.title }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Почати урок' })).toHaveAttribute(
      'href',
      `/lessons/${firstLesson.id}`,
    )
  })

  it('moves to the second lesson when the first one is passed', async () => {
    recordLessonResult(firstLesson.id, 80)
    openHome()

    expect(
      await screen.findByRole('heading', { name: secondLesson.title }),
    ).toBeVisible()
  })

  it('says when everything is passed', async () => {
    for (const { id } of courseFixture) recordLessonResult(id, 100)
    openHome()

    expect(await screen.findByText('Усі відкриті уроки пройдено')).toBeVisible()
  })

  it('says when there are no lessons yet', async () => {
    server.use(http.get('*/api/lessons', () => HttpResponse.json([])))
    openHome()

    expect(await screen.findByText('Уроків поки немає')).toBeVisible()
  })

  it('offers to load lessons again after a failure', async () => {
    server.use(
      http.get('*/api/lessons', () => new HttpResponse(null, { status: 503 }), {
        once: true,
      }),
    )
    const { user } = openHome()

    await user.click(
      await screen.findByRole('button', { name: 'Спробувати ще раз' }),
    )

    expect(
      await screen.findByRole('heading', { name: firstLesson.title }),
    ).toBeVisible()
  })

  it('recalculates the level length for another pace', async () => {
    const { user } = openHome()

    expect(screen.getByText('19 тижнів')).toBeVisible()
    await user.click(screen.getByRole('radio', { name: '5' }))

    expect(screen.getByText('8 тижнів')).toBeVisible()
  })
})
