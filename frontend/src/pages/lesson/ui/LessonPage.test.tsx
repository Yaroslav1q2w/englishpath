import { CheckAnswersRequest } from '@englishpath/domain'
import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { recordLessonResult } from '@/entities/lesson-progress'
import { useLessonProgressStore } from '@/entities/lesson-progress/model/lesson-progress.store'
import { courseFixture, secondLesson } from '@/test/course.fixture'
import { renderRoutes } from '@/test/render-routes'
import { correctAnswers, explanationOf, lessonFixture } from '../lesson.fixture'
import {
  EMPTY_SESSION,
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
    const { answers } = CheckAnswersRequest.parse(await request.json())
    const results = answers.map(({ setId, itemId, answer }) => {
      const key = `${setId}/${itemId}`
      const correctAnswer = correctAnswers[key]
      return {
        setId,
        itemId,
        correct: JSON.stringify(answer) === JSON.stringify(correctAnswer),
        correctAnswer,
        explanation: explanationOf(key),
      }
    })
    return HttpResponse.json({ results })
  }),
)

function openLesson(page?: string, lessonId = lessonFixture.id) {
  const path = page ? `/lessons/${lessonId}/${page}` : `/lessons/${lessonId}`
  return renderRoutes(
    [{ path: '/lessons/:lessonId/:page?', Component: LessonPage }],
    path,
  )
}

const heading = (name: string) =>
  screen.findByRole('heading', { level: 1, name })
const blockHeading = (name: string) =>
  screen.findByRole('heading', { level: 2, name })
const block = (name: string) => screen.findByRole('region', { name })
const outlineLink = (name: RegExp) =>
  within(screen.getByRole('navigation', { name: 'План уроку' })).getByRole(
    'link',
    { name },
  )
const button = (name: string) => screen.findByRole('button', { name })

async function choose(user: UserEvent, item: string, option: string) {
  const group = await screen.findByRole('group', { name: item })
  await user.click(within(group).getByRole('radio', { name: option }))
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => {
  useLessonSessionStore.setState({ sessions: {} })
  useLessonProgressStore.setState({ bestPercentByLesson: {} })
})
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('LessonPage', () => {
  it('opens a new lesson on the overview and starts it', async () => {
    const { user, router } = openLesson()

    expect(await heading(lessonFixture.title)).toBeVisible()
    expect(screen.getByText('Розповісти про свій тиждень.')).toBeVisible()

    await user.click(screen.getByRole('link', { name: /Почати урок/ }))

    expect(await heading('Розминка')).toBeVisible()
    expect(router.state.location.pathname).toBe(
      `/lessons/${lessonFixture.id}/warm-up`,
    )
  })

  it('opens the exercises of a section on one page', async () => {
    const { user, router } = openLesson('overview')
    await heading(lessonFixture.title)

    await user.click(outlineLink(/Встав форму/))

    expect(await heading('Граматика на практиці')).toBeVisible()
    expect(await blockHeading('Встав форму')).toBeVisible()
    expect(screen.getByText('Вправа 1 з 1')).toBeVisible()
    expect(router.state.location.pathname).toBe(
      `/lessons/${lessonFixture.id}/grammar-practice`,
    )
  })

  it('links the outline to the exercises further down the page', async () => {
    openLesson('words')

    expect(await blockHeading('Нові слова')).toBeVisible()
    expect(await blockHeading('Вибери переклад')).toBeVisible()
    expect(outlineLink(/Вибери переклад/)).toHaveAttribute(
      'href',
      `/lessons/${lessonFixture.id}/words#words-1`,
    )
    expect(outlineLink(/Нові слова/)).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('takes an old address of an exercise to its section', async () => {
    const { router } = openLesson('words-1')

    expect(await blockHeading('Вибери переклад')).toBeVisible()
    expect(router.state.location).toMatchObject({
      pathname: `/lessons/${lessonFixture.id}/words`,
      hash: '#words-1',
    })
  })

  it('teaches the rule part by part before the words', async () => {
    const { user } = openLesson('review')
    await blockHeading('Пам’ятаєш урок 1?')

    await user.click(screen.getByRole('link', { name: /Далі/ }))

    expect(await heading('Ствердження')).toBeVisible()
    expect(screen.getByText('Граматика · Правило 1 з 2')).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Present Simple' }),
    ).toBeVisible()
    expect(screen.getByText('cook', { selector: 'mark' })).toBeVisible()
    expect(screen.getByRole('table', { name: 'Форми' })).toBeVisible()
    expect(screen.getByText('Як в українській')).toBeVisible()
    expect(screen.getByRole('list', { name: 'Приклади' })).toHaveTextContent(
      'He cooks every day.',
    )

    const parts = screen.getByRole('list', { name: 'Частини правила' })
    await user.click(within(parts).getByRole('link', { name: 'Заперечення' }))
    expect(await heading('Заперечення')).toBeVisible()
  })

  it('sums up the rule on the cheat sheet and links to it from the grammar exercises', async () => {
    const { user } = openLesson('grammar-practice')
    await heading('Граматика на практиці')

    await user.click(
      screen.getByRole('link', { name: 'Шпаргалка з граматики' }),
    )

    expect(await heading('Шпаргалка')).toBeVisible()
    expect(screen.getByRole('table')).toHaveTextContent("He doesn't cook.")
    expect(screen.getByText('Після he — -s.')).toBeVisible()
    expect(screen.getByText(/^Хто діє — he\? Тоді/)).toBeVisible()
  })

  it('continues from the first page that is not done', async () => {
    useLessonSessionStore.setState({
      sessions: {
        [lessonFixture.id]: {
          ...EMPTY_SESSION,
          visited: ['overview', 'warm-up'],
        },
      },
    })

    const { router } = openLesson()

    expect(await blockHeading('Пам’ятаєш урок 1?')).toBeVisible()
    expect(router.state.location.pathname).toBe(
      `/lessons/${lessonFixture.id}/review`,
    )
  })

  it('asks to listen to the dialogue before its text', async () => {
    const { user } = openLesson('dialogue')

    expect(await blockHeading('Послухай: про що розмова?')).toBeVisible()
    expect(screen.getByText(/Відкрий текст діалогу нижче/)).toBeVisible()
    expect(await blockHeading('At work')).toBeVisible()
    expect(screen.queryByText('Are you busy?')).not.toBeInTheDocument()

    const listening = await block('Послухай: про що розмова?')
    await choose(user, 'Ben cooks today.', 'Правда')
    await user.click(
      within(listening).getByRole('button', { name: 'Перевірити' }),
    )

    expect(await screen.findByText('Are you busy?')).toBeVisible()
    expect(getSession(lessonFixture.id).visited).toContain('dialogue')
  })

  it('shows the text of the dialogue at once if asked', async () => {
    const { user } = openLesson('dialogue')

    await user.click(await button('Показати текст діалогу'))

    expect(await screen.findByText('Are you busy?')).toBeVisible()
  })

  it('shows a sample after an answer about yourself', async () => {
    const { user } = openLesson('practice')
    await blockHeading('Про себе')

    expect(screen.getByText('In the evening I usually …')).toBeVisible()
    await user.type(
      screen.getByRole('textbox', { name: 'Що ти зазвичай робиш увечері?' }),
      'I watch films.',
    )
    await user.click(screen.getByRole('button', { name: 'Показати зразки' }))

    expect(
      await screen.findByText('Порівняй свої відповіді зі зразками'),
    ).toBeVisible()
    expect(screen.getByText('In the evening I usually read.')).toBeVisible()
    expect(screen.getByLabelText('Готово')).toBeVisible()
    expect(screen.queryByLabelText('Правильно')).not.toBeInTheDocument()
  })

  it('tells how long the lesson takes', async () => {
    openLesson('overview')

    expect(await screen.findByText(/близько 1 год 20 хв/)).toBeVisible()
  })

  it('opens the overview for an unknown page', async () => {
    openLesson('homework')

    expect(await heading(lessonFixture.title)).toBeVisible()
  })

  it('checks an exercise, explains the mistakes and lets fix them', async () => {
    const { user } = openLesson('words')
    const exercise = await block('Вибери переклад')

    await choose(user, 'cook', 'готувати')
    await choose(user, 'relax', 'працювати')
    await user.click(
      within(exercise).getByRole('button', { name: 'Перевірити' }),
    )

    expect(await within(exercise).findByText('Правильно 1 з 2')).toBeVisible()
    expect(
      within(exercise).getByText('Правильна відповідь:').parentElement,
    ).toHaveTextContent('відпочивати')
    expect(within(exercise).getByText(explanationOf('words-1/2'))).toBeVisible()

    await user.click(
      within(exercise).getByRole('button', { name: 'Виправити помилки' }),
    )
    await choose(user, 'relax', 'відпочивати')
    await user.click(
      within(exercise).getByRole('button', { name: 'Перевірити' }),
    )

    expect(await within(exercise).findByText('Правильно 2 з 2')).toBeVisible()
    expect(outlineLink(/Вибери переклад/)).toHaveTextContent('зроблено')
    expect(
      within(exercise).getByRole('link', { name: 'Далі' }),
    ).toHaveAttribute('href', `/lessons/${lessonFixture.id}/grammar-practice`)
  })

  it('keeps the answers when the check fails, and checks them again', async () => {
    server.use(
      http.post(
        '*/api/lessons/:lessonId/answers',
        () => new HttpResponse(null, { status: 503 }),
        { once: true },
      ),
    )
    const { user } = openLesson('grammar-practice')
    await user.type(await screen.findByLabelText('Пропущене слово'), 'cooks')

    await user.click(screen.getByRole('button', { name: 'Перевірити' }))

    expect(
      await screen.findByText(
        'Не вдалося перевірити відповіді. Спробуй ще раз.',
      ),
    ).toBeVisible()
    expect(screen.getByLabelText('Пропущене слово')).toHaveValue('cooks')

    await user.click(screen.getByRole('button', { name: 'Перевірити' }))

    expect(await screen.findByText('Правильно 1 з 1')).toBeVisible()
  })

  it('shows the test result only after finishing and keeps the best one', async () => {
    const { user } = openLesson('test')
    await heading('Перевір себе')

    for (const letter of ['A', 'B', 'C', 'D']) {
      await choose(user, `Statement ${letter}.`, 'Правда')
    }
    await choose(user, 'Statement E.', 'Неправда')
    expect(
      screen.queryByText(explanationOf('test-1/5')),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Завершити тест' }))

    expect(
      await screen.findByRole('heading', { name: '80% Урок пройдено' }),
    ).toBeVisible()
    expect(screen.getByText(explanationOf('test-1/5'))).toBeVisible()
    expect(
      screen.getByRole('link', {
        name: `Наступний урок: ${secondLesson.title}`,
      }),
    ).toBeVisible()
    expect(useLessonProgressStore.getState().bestPercentByLesson).toEqual({
      [lessonFixture.id]: 80,
    })

    await user.click(screen.getByRole('button', { name: 'Пройти тест ще раз' }))

    expect(await button('Завершити тест')).toBeDisabled()
    expect(getSession(lessonFixture.id).results['test-1']).toBeUndefined()
    expect(useLessonProgressStore.getState().bestPercentByLesson).toEqual({
      [lessonFixture.id]: 80,
    })
  })

  it('shows the translation of a word in the text', async () => {
    const { user } = openLesson('reading')

    await user.click(await screen.findByRole('button', { name: 'cook' }))

    expect(await screen.findByText('готувати')).toBeVisible()
  })

  it('does not open a locked lesson by its address', async () => {
    openLesson(undefined, secondLesson.id)

    expect(await screen.findByText('Цей урок ще закрито')).toBeVisible()
    expect(
      screen.getByRole('link', { name: `Відкрити «${lessonFixture.title}»` }),
    ).toHaveAttribute('href', `/lessons/${lessonFixture.id}`)
  })

  it('opens a lesson when the previous one is passed', async () => {
    recordLessonResult(lessonFixture.id, 80)

    openLesson(undefined, secondLesson.id)

    expect(await heading(lessonFixture.title)).toBeVisible()
  })

  it('opens the lesson even if the course list fails', async () => {
    server.use(
      http.get('*/api/lessons', () => new HttpResponse(null, { status: 503 })),
    )

    openLesson()

    expect(await heading(lessonFixture.title)).toBeVisible()
  })

  it('says that there is no such lesson', async () => {
    openLesson(undefined, 'a2-u09-l09')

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

    await waitFor(async () =>
      expect(await heading(lessonFixture.title)).toBeVisible(),
    )
  })
})
