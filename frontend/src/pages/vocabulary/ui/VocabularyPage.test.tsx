import { screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { renderRoutes } from '@/test/render-routes'
import { foodSummary, numbersSummary } from '@/test/topic.fixture'
import { VocabularyPage } from './VocabularyPage'

const server = setupServer(
  http.get('*/api/topics', () =>
    HttpResponse.json([foodSummary, numbersSummary]),
  ),
)

const openVocabulary = () =>
  renderRoutes([{ path: '/words', Component: VocabularyPage }], '/words')

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('VocabularyPage', () => {
  it('leads to the levels and counts their topics and words', async () => {
    openVocabulary()

    const a1 = await screen.findByRole('link', { name: /^A1/ })
    expect(a1).toHaveAttribute('href', '/words/a1')
    expect(a1).toHaveTextContent('Початковий')
    expect(a1).toHaveTextContent('2 теми')
    expect(a1).toHaveTextContent('5 слів')
    const a2 = screen.getByRole('link', { name: /^A2/ })
    expect(a2).toHaveAttribute('href', '/words/a2')
    expect(a2).toHaveTextContent('1 тема')
    expect(a2).toHaveTextContent('1 слово')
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
