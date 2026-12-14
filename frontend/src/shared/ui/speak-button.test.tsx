import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SpeakButton } from './speak-button'

describe('SpeakButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads the word with a British voice', async () => {
    const speak = vi.fn<(utterance: SpeechSynthesisUtterance) => void>()
    const british = { name: 'Google UK English Female', lang: 'en-GB' }
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [{ name: 'Eddy', lang: 'en-GB' }, british],
    })
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        lang = ''
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    )
    render(<SpeakButton text="garlic" />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Прослухати garlic' }),
    )

    expect(speak.mock.lastCall?.[0]).toMatchObject({
      text: 'garlic',
      lang: 'en-GB',
      voice: british,
    })
  })

  it('is absent when the browser cannot speak', () => {
    render(<SpeakButton text="garlic" />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
