const NATURAL_VOICE = /google|natural|premium|enhanced/i
const ROBOTIC_VOICE = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i

// Chrome loads the voices only after the first request for them.
if (canSpeak()) speechSynthesis.getVoices()

export function canSpeak(): boolean {
  return 'speechSynthesis' in window
}

export function pickVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  const british = voices.filter(({ lang }) => /^en[-_]GB$/i.test(lang))
  return (
    british.find(({ name }) => NATURAL_VOICE.test(name)) ??
    british.find(({ name }) => !ROBOTIC_VOICE.test(name)) ??
    british[0]
  )
}

export function speak(text: string): void {
  speakAll([text])
}

// One after another: the browser queues the utterances.
export function speakAll(texts: readonly string[]): void {
  const voice = pickVoice(speechSynthesis.getVoices()) ?? null
  speechSynthesis.cancel()
  for (const text of texts) {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-GB'
    utterance.rate = 0.9
    utterance.voice = voice
    speechSynthesis.speak(utterance)
  }
}

export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel()
}
