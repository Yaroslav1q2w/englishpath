import { screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { useWordProgressStore } from '@/entities/word-progress/model/word-progress.store'
import { renderRoutes } from '@/test/render-routes'
import { foodSummary, homeSummary, numbersSummary } from '@/test/topic.fixture'
import { VocabularyPage } from './VocabularyPage'

const server = setupServer(
  http.get('*/api/topics', () =>
    HttpResponse.json([homeSummary, foodSummary, numbersSummary]),
  ),
)

const openVocabulary = () =>
  renderRoutes([{ path: '/words', Component: VocabularyPage }], '/words')

const levelCard = async (name: RegExp) =>
  within(await screen.findByRole('article', { name }))

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => useWordProgressStore.setState({ knownWordIds: [] }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('VocabularyPage', () => {
  it('leads to the levels and counts their topics and words', async () => {
    openVocabulary()

    const a1 = await levelCard(/^A1/)
    expect(a1.getByRole('link', { name: 'A1 Початковий' })).toHaveAttribute(
      'href',
      '/words/a1',
    )
    expect(a1.getByText('3 теми')).toBeVisible()
    expect(a1.getByText('6 слів')).toBeVisible()
    const a2 = await levelCard(/^A2/)
    expect(a2.getByText('1 тема')).toBeVisible()
    expect(a2.getByText('1 слово')).toBeVisible()
    expect(screen.queryByRole('link', { name: /Продовжити/ })).toBeNull()
  })

  it('shows the progress and continues the last topic', async () => {
    useWordProgressStore.setState({ knownWordIds: ['bed-noun', 'apple-noun'] })
    openVocabulary()

    const a1 = await levelCard(/^A1/)
    expect(a1.getByText('Пройдено 1 з 3 тем')).toBeVisible()
    expect(a1.getByText('2 з 6 слів')).toBeVisible()
    expect(a1.getByText('Далі: Їжа і напої')).toBeVisible()
    expect(
      a1.getByRole('link', { name: 'Продовжити: Їжа і напої' }),
    ).toHaveAttribute('href', '/words/a1/food/cards')
    const a2 = await levelCard(/^A2/)
    expect(a2.queryByRole('link', { name: /Продовжити/ })).toBeNull()
  })

  it('has nothing to continue on a passed level', async () => {
    useWordProgressStore.setState({ knownWordIds: ['garlic-noun'] })
    openVocabulary()

    const a2 = await levelCard(/^A2/)
    expect(a2.getByText('Рівень пройдено')).toBeVisible()
    expect(a2.queryByRole('link', { name: /Продовжити/ })).toBeNull()
  })

  it('does not link to the levels without words', async () => {
    openVocabulary()

    expect(await screen.findByRole('heading', { name: /^B1/ })).toBeVisible()
    expect(screen.getByRole('heading', { name: /^B2/ })).toBeVisible()
    expect(screen.queryByRole('link', { name: /^B/ })).not.toBeInTheDocument()
    expect(screen.getAllByText('Готуємо')).toHaveLength(2)
  })

  it('offers to try again after an error', async () => {
    server.use(
      http.get('*/api/topics', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = openVocabulary()

    await user.click(
      await screen.findByRole('button', { name: 'Спробувати ще раз' }),
    )

    expect(await screen.findByRole('link', { name: /^A1/ })).toBeVisible()
  })
})
