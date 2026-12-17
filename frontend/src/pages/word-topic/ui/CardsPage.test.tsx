import { screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { useWordProgressStore } from '@/entities/word-progress/model/word-progress.store'
import { renderRoutes } from '@/test/render-routes'
import { foodTopic } from '@/test/topic.fixture'
import { CardsPage } from './CardsPage'

const server = setupServer(
  http.get('*/api/topics/food', () => HttpResponse.json(foodTopic)),
)

const openCards = (level: string) =>
  renderRoutes(
    [{ path: '/words/:level/:topicId/cards', Component: CardsPage }],
    `/words/${level}/food/cards`,
  )

const button = (name: string) => screen.findByRole('button', { name })

const knownWordIds = () => useWordProgressStore.getState().knownWordIds

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useWordProgressStore.setState({ knownWordIds: [] }))
afterAll(() => server.close())

describe('CardsPage', () => {
  it('hides the translation until asked', async () => {
    const { user } = openCards('a2')

    expect(await screen.findByText('garlic')).toBeVisible()
    expect(screen.queryByText('часник')).not.toBeInTheDocument()
    expect(screen.getByText('Згадай переклад')).toBeVisible()
    expect(
      screen.queryByText('Незлічуване: some garlic.', { exact: false }),
    ).not.toBeInTheDocument()
    await user.click(await button('Показати переклад'))

    expect(screen.getByText('часник')).toBeVisible()
    expect(screen.queryByText('Згадай переклад')).not.toBeInTheDocument()
    expect(
      screen.getByText('Незлічуване: some garlic.', { exact: false }),
    ).toBeVisible()
  })

  it('leads back to the topic on the same level', async () => {
    openCards('a2')

    expect(
      await screen.findByRole('link', { name: 'Вийти з карток' }),
    ).toHaveAttribute('href', '/words/a2/food')
  })

  it('ends when every word is known', async () => {
    const { user } = openCards('a1')

    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))
    expect(screen.getByText('1 з 2')).toBeVisible()
    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))

    expect(
      await screen.findByRole('heading', { name: '2 слова пройдено' }),
    ).toBeVisible()
  })

  it('brings a word back and lists it in the summary', async () => {
    const { user } = openCards('a2')

    await user.click(await button('Показати переклад'))
    await user.click(await button('Повторити'))
    expect(await button('Показати переклад')).toHaveFocus()
    expect(screen.queryByText('часник')).not.toBeInTheDocument()
    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))

    expect(await screen.findByText('Варто повторити')).toBeVisible()
    expect(screen.getByText('З першого разу — 0 з 1.')).toBeVisible()
    expect(screen.getByText('garlic')).toBeVisible()
  })

  it('remembers the words the user knows', async () => {
    const { user } = openCards('a2')

    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))

    expect(knownWordIds()).toEqual(['garlic-noun'])
  })

  it('forgets a word the user wants to repeat', async () => {
    useWordProgressStore.setState({ knownWordIds: ['garlic-noun'] })
    const { user } = openCards('a2')

    await user.click(await button('Показати переклад'))
    await user.click(await button('Повторити'))

    expect(knownWordIds()).toEqual([])
  })

  it('says in the summary that the topic is passed', async () => {
    const { user } = openCards('a2')

    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))

    expect(
      await screen.findByText('Тему «Готуємо і замовляємо» пройдено'),
    ).toBeVisible()
    expect(screen.getByText('1 з 1 слова')).toBeVisible()
  })

  it('starts a new round from the summary', async () => {
    const { user } = openCards('a2')
    await user.click(await button('Показати переклад'))
    await user.click(await button('Знаю'))

    await user.click(await button('Почати спочатку'))

    expect(await button('Показати переклад')).toBeVisible()
  })
})
