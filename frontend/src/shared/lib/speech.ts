export function canSpeak(): boolean {
  return 'speechSynthesis' in window
}

export function speak(text: string): void {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  utterance.rate = 0.9
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
}
