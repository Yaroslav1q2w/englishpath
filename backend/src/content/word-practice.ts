import type { ExerciseSet, Lesson, Section } from '@englishpath/domain'

export const MIN_WORD_PRACTICE = 2

const PRACTICE_SECTIONS: ReadonlySet<Section> = new Set([
  'words',
  'grammar',
  'reading',
  'listening',
  'dialogue',
  'practice',
])

// Regular endings cover "works" and "cooking", but not "has breakfast".
const IRREGULAR_FORMS: Record<string, string[]> = {
  be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
  have: ['has', 'had', 'having'],
  do: ['does', 'did', 'done', 'doing'],
  go: ['goes', 'went', 'gone', 'going'],
  get: ['gets', 'got', 'getting'],
  take: ['takes', 'took', 'taken', 'taking'],
}

export function checkWordPractice(
  lesson: Pick<Lesson, 'id' | 'newWords' | 'exercises'>,
): string[] {
  const items = lesson.exercises
    .filter(({ section }) => PRACTICE_SECTIONS.has(section))
    .flatMap(itemTexts)
    .map((texts) => texts.join('\n'))

  return lesson.newWords.flatMap(({ id, word }) => {
    const pattern = wordPattern(word)
    const count = items.filter((text) => pattern.test(text)).length
    return count >= MIN_WORD_PRACTICE
      ? []
      : [
          `${lesson.id}: new word "${id}" is in ${count} exercise item(s), needs at least ${MIN_WORD_PRACTICE}`,
        ]
  })
}

export function wordPattern(word: string): RegExp {
  const tokens = word.toLowerCase().trim().split(/\s+/).map(tokenPattern)
  return new RegExp(`(?<![a-z])${tokens.join('\\s+')}(?![a-z])`, 'i')
}

function tokenPattern(token: string): string {
  const irregular = IRREGULAR_FORMS[token]
  if (irregular) return `(?:${[token, ...irregular].join('|')})`
  return `${escapeRegExp(stem(token))}[a-z]*`
}

// polite → polit(e|ely), friendly → friendl(y|ier); short words stay whole.
function stem(token: string): string {
  if (token.length > 3 && token.endsWith('e')) return token.slice(0, -1)
  if (token.length > 4 && /[^aeiou]y$/.test(token)) return token.slice(0, -1)
  return token
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// What the user reads or writes in each item; explanations come after the check.
function itemTexts(set: ExerciseSet): string[][] {
  switch (set.type) {
    case 'choose':
      return set.items.map(({ prompt, options }) => [
        prompt,
        ...options.map(({ text }) => text),
      ])
    case 'true_false':
      return set.items.map(({ statement }) => [statement])
    case 'match':
      return set.items.map(({ left, right }) => [left, right])
    case 'fill_gap':
      return set.items.map(({ sentence, hint, accepted }) => [
        sentence,
        hint ?? '',
        ...accepted,
      ])
    case 'write_sentence':
      return set.items.map(({ prompt, cue, accepted }) => [
        prompt,
        cue ?? '',
        ...accepted,
      ])
    case 'build_sentence':
      return set.items.map(({ uk, answer }) => [uk, answer])
    case 'order':
      return set.items.map(({ lines }) => lines)
    case 'categorize':
      return set.items.map(({ text }) => [text])
    case 'personal':
      return set.items.map(({ prompt, starter, sample }) => [
        prompt,
        starter ?? '',
        sample,
      ])
  }
}
