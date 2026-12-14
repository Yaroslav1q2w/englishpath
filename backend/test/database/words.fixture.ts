import type { TopicWord } from '@englishpath/domain'

export function word(
  text: string,
  level: TopicWord['level'],
  translation = `переклад ${text}`,
): TopicWord {
  return {
    id: `${text.normalize('NFD').replace(/\p{M}/gu, '')}-noun`,
    word: text,
    partOfSpeech: 'noun',
    level,
    translation,
    ipa: `/${text}/`,
    example: { en: `This is ${text}.`, uk: `Це ${translation}.` },
  }
}
