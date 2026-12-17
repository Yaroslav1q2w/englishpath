import {
  type PartOfSpeech,
  type PublicLesson,
  parseReadingText,
} from '@englishpath/domain'

// "[worked](work-verb) hard" -> "worked hard", for reading aloud.
export function plainParagraphs(text: string): string[] {
  return parseReadingText(text).map((segments) =>
    segments.map((segment) => segment.text).join(''),
  )
}

export function spokenLines(
  dialogue: NonNullable<PublicLesson['dialogue']>,
): string[] {
  return dialogue.lines.map(({ text }) => plainParagraphs(text).join(' '))
}

export const PART_OF_SPEECH: Record<PartOfSpeech, string> = {
  noun: 'іменник',
  verb: 'дієслово',
  adj: 'прикметник',
  adv: 'прислівник',
  pron: 'займенник',
  prep: 'прийменник',
  conj: 'сполучник',
  det: 'означник',
  num: 'числівник',
  interj: 'вигук',
  phrase: 'вираз',
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length
}
