import type {
  GrammarPoint,
  PublicExerciseSet,
  PublicLesson,
  Section,
} from '@englishpath/domain'
import { paths } from '@/shared/config'

export type OutlineEntry =
  | {
      kind:
        | 'overview'
        | 'warm-up'
        | 'cheat-sheet'
        | 'words'
        | 'reading'
        | 'dialogue'
        | 'test'
      id: string
      title: string
    }
  | {
      kind: 'rule'
      id: string
      title: string
      point: GrammarPoint
      number: number
    }
  | { kind: 'exercise'; id: string; title: string; set: PublicExerciseSet }

export type EntryKind = OutlineEntry['kind']
export type ExerciseEntry = Extract<OutlineEntry, { kind: 'exercise' }>

export interface OutlineSection {
  id: string
  title: string
  // Optional sections don't count towards the progress of the lesson.
  isOptional: boolean
  // The rule is read part by part, while the exercises of a section follow
  // one another on a single page.
  isOnePage: boolean
  entries: OutlineEntry[]
}

export interface LessonPage {
  id: string
  title: string
  section: OutlineSection
  entries: OutlineEntry[]
}

export interface EntryAddress {
  pageId: string
  hash?: string
}

export const rulePageId = (number: number) => `rule-${number}`

// The rule comes before the words: its examples are short and translated, while
// the grammar exercises already use the new words. Listening comes before the
// text of the dialogue: first by ear, then with the text.
export function lessonOutline(lesson: PublicLesson): OutlineSection[] {
  const exercisesOf = (section: Section): OutlineEntry[] =>
    lesson.exercises
      .filter((set) => set.section === section)
      .map((set) => ({ kind: 'exercise', id: set.id, title: set.title, set }))
  const info = (kind: EntryKind, title: string): OutlineEntry[] => [
    { kind, id: kind, title } as OutlineEntry,
  ]

  const sections: OutlineSection[] = [
    pagesSection('start', 'Початок', [
      ...info('overview', 'Огляд уроку'),
      ...(lesson.warmUp ? info('warm-up', 'Розминка') : []),
    ]),
    onePageSection('review', 'Повторення', exercisesOf('review')),
    pagesSection('grammar', 'Граматика', [
      ...lesson.grammar.points.map((point, index): OutlineEntry => ({
        kind: 'rule',
        id: rulePageId(index + 1),
        title: point.title,
        point,
        number: index + 1,
      })),
      ...info('cheat-sheet', 'Шпаргалка'),
    ]),
    onePageSection('words', 'Слова', [
      ...info('words', 'Нові слова'),
      ...exercisesOf('words'),
    ]),
    onePageSection(
      'grammar-practice',
      'Граматика на практиці',
      exercisesOf('grammar'),
    ),
    onePageSection('reading', 'Читання', [
      ...info('reading', 'Текст'),
      ...exercisesOf('reading'),
    ]),
    onePageSection('dialogue', 'Діалог', [
      ...exercisesOf('listening'),
      ...(lesson.dialogue ? info('dialogue', 'Текст діалогу') : []),
      ...exercisesOf('dialogue'),
    ]),
    onePageSection('practice', 'Практика', exercisesOf('practice')),
    pagesSection('test', 'Перевір себе', info('test', 'Тест')),
    {
      ...onePageSection('extra', 'Додатково', exercisesOf('extra')),
      isOptional: true,
    },
  ]
  return sections.filter(({ entries }) => entries.length > 0)
}

export function lessonPages(outline: OutlineSection[]): LessonPage[] {
  return outline.flatMap((section) =>
    section.isOnePage
      ? [
          {
            id: section.id,
            title: section.title,
            section,
            entries: section.entries,
          },
        ]
      : section.entries.map((entry) => ({
          id: entry.id,
          title: entry.title,
          section,
          entries: [entry],
        })),
  )
}

export function outlineEntries(outline: OutlineSection[]): OutlineEntry[] {
  return outline.flatMap(({ entries }) => entries)
}

export function requiredEntries(outline: OutlineSection[]): OutlineEntry[] {
  return outline
    .filter(({ isOptional }) => !isOptional)
    .flatMap(({ entries }) => entries)
}

export function sectionOf(
  outline: OutlineSection[],
  entryId: string,
): OutlineSection | undefined {
  return outline.find(({ entries }) => entries.some(({ id }) => id === entryId))
}

// The first entry of a page opens with the page; the others need an anchor.
export function entryAddress(
  outline: OutlineSection[],
  entryId: string,
): EntryAddress | undefined {
  const section = sectionOf(outline, entryId)
  if (!section) return undefined
  if (!section.isOnePage) return { pageId: entryId }
  return section.entries[0].id === entryId
    ? { pageId: section.id }
    : { pageId: section.id, hash: entryId }
}

// An unknown entry leads to the overview.
export function entryPath(
  lessonId: string,
  outline: OutlineSection[],
  entryId: string,
): string {
  const address = entryAddress(outline, entryId) ?? { pageId: 'overview' }
  const path = paths.lesson(lessonId, address.pageId)
  return address.hash ? `${path}#${address.hash}` : path
}

export function nextEntry(
  outline: OutlineSection[],
  entryId: string,
): OutlineEntry | undefined {
  const entries = outlineEntries(outline)
  const index = entries.findIndex(({ id }) => id === entryId)
  return index === -1 ? undefined : entries[index + 1]
}

function pagesSection(
  id: string,
  title: string,
  entries: OutlineEntry[],
): OutlineSection {
  return { id, title, isOptional: false, isOnePage: false, entries }
}

function onePageSection(
  id: string,
  title: string,
  entries: OutlineEntry[],
): OutlineSection {
  return { id, title, isOptional: false, isOnePage: true, entries }
}
