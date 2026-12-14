import { CheckAnswerRequest } from '@englishpath/domain'
import { screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { recordLessonResult } from '@/entities/lesson-progress'
import { useLessonProgressStore } from '@/entities/lesson-progress/model/lesson-progress.store'
import { courseFixture, secondLesson } from '@/test/course.fixture'
import { renderRoutes } from '@/test/render-routes'
import { correctAnswers, lessonFixture } from '../lesson.fixture'
import {
  type LessonSession,
  getSession,
  useLessonSessionStore,
} from '../model/lesson-session.store'
import { LessonPage } from './LessonPage'

const server = setupServer(
  http.get('*/api/lessons', () => HttpResponse.json(courseFixture)),
  http.get('*/api/lessons/:lessonId', ({ params }) =>
    courseFixture.some(({ id }) => id === params.lessonId)
      ? HttpResponse.json({ ...lessonFixture, id: params.lessonId })
      : HttpResponse.json({ errorCode: 'LESSON_NOT_FOUND' }, { status: 404 }),
  ),
  http.post('*/api/lessons/:lessonId/answers', async ({ request }) => {
    const { taskId, answer } = CheckAnswerRequest.parse(await request.json())
    const correctAnswer = correctAnswers[taskId]
    const correct = JSON.stringify(answer) === JSON.stringify(correctAnswer)
    return HttpResponse.json({ correct, correctAnswer })
  }),
)

const READY_FOR_READING: LessonSession = {
  viewedSteps: ['intro', 'words', 'grammar'],
  wordsSeen: 2,
  results: {},
}

function openLesson(path = `/lessons/${lessonFixture.id}`) {
  return renderRoutes(
    [{ path: '/lessons/:lessonId/:step?', Component: LessonPage }],
    path,
  )
}

function startFrom(session: LessonSession) {
  useLessonSessionStore.setState({ sessions: { [lessonFixture.id]: session } })
}

const button = (name: string) => screen.findByRole('button', { name })

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => {
  useLessonSessionStore.setState({ sessions: {} })
  useLessonProgressStore.setState({ bestPercentByLesson: {} })
})
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('LessonPage', () => {
  it('goes through the whole lesson', async () => {
    const { router, user } = openLesson()

    await user.click(await button('Почати'))
    for (let card = 0; card < lessonFixture.newWords.length; card++) {
      await user.click(await button('Показати переклад'))
      await user.click(await button('Далі'))
    }
    await screen.findByRole('heading', { name: 'Present Simple' })
    await user.click(await button('Далі'))

    await user.click(await screen.findByRole('radio', { name: 'At home' }))
    await user.click(await button('Перевірити'))
    await user.click(await button('До практики'))

    await user.click(await screen.findByRole('radio', { name: 'готувати' }))
    await user.click(await button('Перевірити'))
    await user.click(await button('Далі'))

    for (const translation of ['готувати', 'відпочивати', 'працювати']) {
      await user.click(await button(translation))
    }
    await user.click(await button('Перевірити'))
    await user.click(await button('Далі'))

    await user.type(await screen.findByLabelText('Пропущене слово'), 'cooks')
    await user.keyboard('{Enter}')
    await user.click(await button('Далі'))

    const bank = await screen.findByRole('group', { name: 'Слова' })
    for (const word of ['I', 'relax', 'at', 'home']) {
      await user.click(within(bank).getByRole('button', { name: word }))
    }
    await user.click(await button('Перевірити'))
    await user.click(await button('До підсумку'))

    expect(await screen.findByText('Урок пройдено')).toBeVisible()
    expect(
      screen.getByRole('link', {
        name: `Наступний урок: ${secondLesson.title}`,
      }),
    ).toHaveAttribute('href', `/lessons/${secondLesson.id}`)
    expect(screen.getByText('100%')).toBeVisible()
    expect(router.state.location.pathname).toBe(
      `/lessons/${lessonFixture.id}/summary`,
    )
  })

  it('opens the first step that is not done instead of a closed one', async () => {
    startFrom(READY_FOR_READING)

    const { router } = openLesson(`/lessons/${lessonFixture.id}/summary`)

    await screen.findByRole('heading', { name: 'My day' })
    expect(router.state.location.pathname).toBe(
      `/lessons/${lessonFixture.id}/reading`,
    )
  })

  it('shows the translation of a word in the text', async () => {
    startFrom(READY_FOR_READING)
    const { user } = openLesson()

    await user.click(await button('work'))

    expect(await screen.findByText('працювати')).toBeVisible()
  })

  it('shows the correct answer after a wrong one and locks the task', async () => {
    startFrom(READY_FOR_READING)
    const { user } = openLesson()

    expect(await button('Перевірити')).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: 'In an office' }))
    await user.click(await button('Перевірити'))

    const feedback = await screen.findByText('Неправильно')
    expect(feedback.parentElement).toHaveTextContent(
      'Правильна відповідь: At home',
    )
    expect(
      screen.getByRole('radio', { name: 'At home, правильно' }),
    ).toBeDisabled()
  })

  it('keeps the answer when the check fails, and checks it again', async () => {
    startFrom(READY_FOR_READING)
    server.use(
      http.post(
        '*/api/lessons/:lessonId/answers',
        () => new HttpResponse(null, { status: 503 }),
        { once: true },
      ),
    )
    const { user } = openLesson()

    await user.click(await screen.findByRole('radio', { name: 'At home' }))
    await user.click(await button('Перевірити'))
    await screen.findByText(/Не вдалося перевірити відповідь/)
    expect(screen.getByRole('radio', { name: 'At home' })).toBeChecked()

    await user.click(await button('Спробувати ще раз'))
    expect(await screen.findByText('Правильно')).toBeVisible()
  })

  it('repeats only the mistakes and updates the result', async () => {
    const results = Object.fromEntries(
      Object.entries(correctAnswers).map(([taskId, correctAnswer], index) => [
        taskId,
        { answer: correctAnswer, correct: index > 1, correctAnswer },
      ]),
    )
    startFrom({ ...READY_FOR_READING, results })
    const { user } = openLesson()

    expect(await screen.findByText('60%')).toBeVisible()
    await user.click(await button('Попрацювати над помилками'))
    expect(await screen.findByText(/1 з 2/)).toBeVisible()

    await user.click(await screen.findByRole('radio', { name: 'At home' }))
    await user.click(await button('Перевірити'))
    await user.click(await button('Далі'))
    await user.click(await screen.findByRole('radio', { name: 'їсти' }))
    await user.click(await button('Перевірити'))
    await user.click(await button('До підсумку'))

    expect(await screen.findByText('80%')).toBeVisible()
    expect(screen.getByText('Урок пройдено')).toBeVisible()
    expect(screen.getByRole('heading', { name: '1 помилка' })).toBeVisible()
  })

  it('starts the lesson over', async () => {
    const results = Object.fromEntries(
      Object.entries(correctAnswers).map(([taskId, correctAnswer]) => [
        taskId,
        { answer: correctAnswer, correct: true, correctAnswer },
      ]),
    )
    startFrom({ ...READY_FOR_READING, results })
    const { user } = openLesson()

    await user.click(await button('Пройти урок спочатку'))

    expect(await button('Почати')).toBeVisible()
    expect(getSession(lessonFixture.id).results).toEqual({})
  })

  it('does not open a locked lesson by its address', async () => {
    openLesson(`/lessons/${secondLesson.id}`)

    expect(await screen.findByText('Цей урок ще закрито')).toBeVisible()
    expect(
      screen.getByRole('link', { name: `Відкрити «${lessonFixture.title}»` }),
    ).toHaveAttribute('href', `/lessons/${lessonFixture.id}`)
  })

  it('opens a lesson when the previous one is passed', async () => {
    recordLessonResult(lessonFixture.id, 80)

    openLesson(`/lessons/${secondLesson.id}`)

    expect(await button('Почати')).toBeVisible()
  })

  it('opens the lesson even if the course list fails', async () => {
    server.use(
      http.get('*/api/lessons', () => new HttpResponse(null, { status: 503 })),
    )

    openLesson()

    expect(await button('Почати')).toBeVisible()
  })

  it('says that there is no such lesson', async () => {
    openLesson('/lessons/a2-u09-l09')

    expect(await screen.findByText('Такого уроку немає')).toBeVisible()
  })

  it('offers to load the lesson again after a failure', async () => {
    server.use(
      http.get(
        '*/api/lessons/:lessonId',
        () => new HttpResponse(null, { status: 503 }),
        { once: true },
      ),
    )
    const { user } = openLesson()

    await user.click(await button('Спробувати ще раз'))

    await waitFor(() =>
      expect(screen.getByText(lessonFixture.title)).toBeVisible(),
    )
  })
})
