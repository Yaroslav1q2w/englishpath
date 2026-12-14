import { screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { useWordProgressStore } from '@/entities/word-progress/model/word-progress.store'
import { renderRoutes } from '@/test/render-routes'
import { foodTopic } from '@/test/topic.fixture'
import { TopicPage } from './TopicPage'

const server = setupServer(
  http.get('*/api/topics/food', () => HttpResponse.json(foodTopic)),
  http.get('*/api/topics/space', () =>
    HttpResponse.json({ errorCode: 'TOPIC_NOT_FOUND' }, { status: 404 }),
  ),
)

const openTopic = (path: string) =>
  renderRoutes([{ path: '/words/:level/:topicId', Component: TopicPage }], path)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useWordProgressStore.setState({ knownWordIds: [] }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('TopicPage', () => {
  it('shows the words of the level from the address', async () => {
    openTopic('/words/a2/food')

    expect(await screen.findByText('garlic')).toBeVisible()
    expect(screen.getByText('часник')).toBeVisible()
    expect(screen.queryByText('apple')).not.toBeInTheDocument()
  })

  it('switches to another level of the topic', async () => {
    const { user, router } = openTopic('/words/a1/food')

    expect(
      await screen.findByRole('heading', { name: 'Їжа і напої A1' }),
    ).toBeVisible()
    await user.click(screen.getByRole('link', { name: 'A2, 1 слово' }))

    expect(
      await screen.findByRole('heading', { name: 'Готуємо і замовляємо A2' }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe('/words/a2/food')
    expect(screen.getByRole('link', { name: 'A2, 1 слово' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('has no level switch when the topic has one level', async () => {
    server.use(
      http.get('*/api/topics/food', () =>
        HttpResponse.json({ ...foodTopic, levels: [foodTopic.levels[0]] }),
      ),
    )
    openTopic('/words/a1/food')

    expect(await screen.findByText('apple')).toBeVisible()
    expect(screen.queryByRole('navigation', { name: 'Рівні теми' })).toBeNull()
  })

  it('shows how many words of the level are known', async () => {
    useWordProgressStore.setState({
      knownWordIds: ['apple-noun', 'garlic-noun'],
    })
    openTopic('/words/a1/food')

    expect(await screen.findByText('1 з 2 слів')).toBeVisible()
  })

  it('leads to the cards of the same level', async () => {
    openTopic('/words/a2/food')

    expect(
      await screen.findByRole('link', { name: 'Вчити слова' }),
    ).toHaveAttribute('href', '/words/a2/food/cards')
  })

  it('leads back to the topics of the same level', async () => {
    openTopic('/words/a2/food')

    expect(
      await screen.findByRole('link', { name: 'Теми A2' }),
    ).toHaveAttribute('href', '/words/a2')
  })

  it('offers the easiest level when the topic has no such words', async () => {
    openTopic('/words/b1/food')

    expect(
      await screen.findByText('У темі «Їжа і напої» ще немає слів B1'),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Перейти до A1' })).toHaveAttribute(
      'href',
      '/words/a1/food',
    )
  })

  it('says that there is no such level', async () => {
    openTopic('/words/c1/food')

    expect(await screen.findByText('Такого рівня немає')).toBeVisible()
  })

  it('says that there is no such topic', async () => {
    openTopic('/words/a2/space')

    expect(await screen.findByText('Такої теми немає')).toBeVisible()
  })
})
