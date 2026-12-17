import { screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { useWordProgressStore } from '@/entities/word-progress/model/word-progress.store'
import { renderRoutes } from '@/test/render-routes'
import { foodSummary, homeSummary, numbersSummary } from '@/test/topic.fixture'
import { LevelPage } from './LevelPage'

const server = setupServer(
  http.get('*/api/topics', () =>
    HttpResponse.json([homeSummary, foodSummary, numbersSummary]),
  ),
)

const openLevel = (path: string) =>
  renderRoutes([{ path: '/words/:level', Component: LevelPage }], path)

async function topicRows() {
  const list = await screen.findByRole('list', { name: /^Теми/ })
  return within(list)
    .getAllByRole('link')
    .map((link) => [
      link.textContent?.match(/^\d+/)?.[0],
      link.getAttribute('href'),
    ])
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useWordProgressStore.setState({ knownWordIds: [] }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('LevelPage', () => {
  it('lists all the topics of the level in order', async () => {
    openLevel('/words/a1')

    expect(await topicRows()).toEqual([
      ['1', '/words/a1/home'],
      ['2', '/words/a1/food'],
      ['3', '/words/a1/numbers'],
    ])
  })

  it('numbers the topics from one on every level', async () => {
    openLevel('/words/a2')

    expect(await topicRows()).toEqual([['1', '/words/a2/food']])
  })

  it('names the topics as on their level', async () => {
    const { user, router } = openLevel('/words/a2')

    expect(
      await screen.findByRole('link', { name: /Готуємо і замовляємо/ }),
    ).toHaveTextContent('1 слово')
    expect(screen.queryByRole('link', { name: /Числа/ })).toBeNull()

    await user.click(screen.getByRole('link', { name: 'A1, Початковий' }))

    expect(router.state.location.pathname).toBe('/words/a1')
    expect(
      await screen.findByRole('link', { name: /Їжа і напої/ }),
    ).toHaveTextContent('2 слова')
    expect(
      screen.getByRole('link', { name: 'A1, Початковий' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('tells which topics are passed, started and new', async () => {
    useWordProgressStore.setState({ knownWordIds: ['bed-noun', 'apple-noun'] })
    openLevel('/words/a1')

    const topic = (name: RegExp) => screen.findByRole('link', { name })
    expect(await topic(/Мій дім/)).toHaveTextContent('Пройдено')
    expect(await topic(/Їжа і напої/)).toHaveTextContent('1 з 2')
    expect(await topic(/Числа/)).toHaveTextContent('Не почато')
  })

  it('marks the topic in progress', async () => {
    useWordProgressStore.setState({ knownWordIds: ['bed-noun', 'apple-noun'] })
    openLevel('/words/a1')

    const topic = (name: RegExp) => screen.findByRole('link', { name })
    expect(await topic(/Їжа і напої/)).toHaveTextContent('Зараз вчиш')
    expect(await topic(/Мій дім/)).not.toHaveTextContent('Зараз вчиш')
    expect(screen.getAllByText('Зараз вчиш')).toHaveLength(1)
  })

  it('marks no topic before the level is started', async () => {
    openLevel('/words/a1')

    expect(await screen.findByRole('link', { name: /Мій дім/ })).toBeVisible()
    expect(screen.queryByText('Зараз вчиш')).toBeNull()
  })

  it('shows the progress of the level once it is started', async () => {
    useWordProgressStore.setState({ knownWordIds: ['bed-noun', 'apple-noun'] })
    openLevel('/words/a1')

    expect(await screen.findByText('Пройдено 1 з 3 тем')).toBeVisible()
    expect(screen.getByText('2 з 6 слів')).toBeVisible()
  })

  it('says that the words of the level are not ready', async () => {
    openLevel('/words/b1')

    expect(await screen.findByText('Слова B1 ще готуємо')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Усі рівні' })).toHaveAttribute(
      'href',
      '/words',
    )
  })

  it('says that there is no such level', async () => {
    openLevel('/words/c1')

    expect(await screen.findByText('Такого рівня немає')).toBeVisible()
    expect(screen.getByRole('link', { name: 'До словника' })).toHaveAttribute(
      'href',
      '/words',
    )
  })

  it('offers to try again after an error', async () => {
    server.use(
      http.get('*/api/topics', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = openLevel('/words/a1')

    await user.click(
      await screen.findByRole('button', { name: 'Спробувати ще раз' }),
    )

    expect(await screen.findByRole('link', { name: /Їжа/ })).toBeVisible()
  })
})
