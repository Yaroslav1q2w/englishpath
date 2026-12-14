import { pickVoice } from './speech'

const voice = (name: string, lang = 'en-GB') =>
  ({ name, lang }) as SpeechSynthesisVoice

describe('pickVoice', () => {
  it.each(['Google UK English Female', 'Microsoft Sonia Online (Natural)'])(
    'prefers the natural voice "%s"',
    (name) => {
      const natural = voice(name)

      expect(pickVoice([voice('Eddy'), voice('Daniel'), natural])).toBe(natural)
    },
  )

  it('avoids robotic voices when there is a better one', () => {
    const daniel = voice('Даніель')

    expect(
      pickVoice([voice('Eddy (англійська (Велика Британія))'), daniel]),
    ).toBe(daniel)
  })

  it('agrees to a robotic voice when there is no other', () => {
    const eddy = voice('Eddy')

    expect(pickVoice([eddy])).toBe(eddy)
  })

  it('takes only British voices', () => {
    const android = voice('English United Kingdom', 'en_GB')

    expect(pickVoice([voice('Google US English', 'en-US'), android])).toBe(
      android,
    )
    expect(pickVoice([voice('Google US English', 'en-US')])).toBeUndefined()
  })
})
