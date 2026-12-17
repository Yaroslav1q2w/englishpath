import { join } from 'node:path'
import { type Level, WordId } from '@englishpath/domain'
import { z } from 'zod'
import { CONTENT_DIR } from '../content/lesson-files.js'
import type { DraftWord } from './cefr-j.js'

export const EXCLUDED_WORDS_FILE = join(
  CONTENT_DIR,
  'words',
  'cefr-j-excluded.json',
)

export const COVERED_LEVELS: readonly Level[] = ['A1', 'A2']

export const ExclusionReason = z.enum([
  'grammar',
  'duplicate',
  'variant',
  'outdated',
  'rare',
  'later',
])
export type ExclusionReason = z.infer<typeof ExclusionReason>

export const ExcludedWords = z.partialRecord(
  ExclusionReason,
  z.array(WordId).min(1),
)
export type ExcludedWords = z.infer<typeof ExcludedWords>

export function checkWordCoverage(
  drafts: DraftWord[],
  publishedIds: Iterable<string>,
  excluded: ExcludedWords,
): string[] {
  const published = new Set(publishedIds)
  const covered = new Map(
    drafts
      .filter(({ level }) => COVERED_LEVELS.includes(level))
      .map((draft) => [draft.id, draft]),
  )
  const reasonOf = new Map<string, ExclusionReason>()
  const errors: string[] = []

  for (const reason of ExclusionReason.options) {
    for (const id of excluded[reason] ?? []) {
      const earlier = reasonOf.get(id)
      if (earlier !== undefined) {
        errors.push(
          `word "${id}" is excluded twice: as ${earlier} and ${reason}`,
        )
        continue
      }
      reasonOf.set(id, reason)
      if (!covered.has(id)) {
        errors.push(`word "${id}" (${reason}) is not an A1–A2 word of CEFR-J`)
      }
      if (published.has(id)) {
        errors.push(`word "${id}" is published, yet excluded as ${reason}`)
      }
    }
  }

  for (const { id, level } of covered.values()) {
    if (!published.has(id) && !reasonOf.has(id)) {
      errors.push(
        `CEFR-J ${level} word "${id}" is neither published nor excluded`,
      )
    }
  }
  return errors
}
