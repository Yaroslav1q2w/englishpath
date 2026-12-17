import type {
  GrammarPoint,
  PublicExerciseSet,
  PublicLesson,
  Section,
} from '@englishpath/domain'

export type OutlinePage =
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

export type PageKind = OutlinePage['kind']

export interface OutlineSection {
  id: string
  title: string
  // Optional pages don't count towards the progress of the lesson.
  isOptional: boolean
  pages: OutlinePage[]
}

export const rulePageId = (number: number) => `rule-${number}`

// The rule comes before the words: its examples are short and translated, while
// the grammar exercises already use the new words. Listening comes before the
// dialogue page: first by ear, then with the text.
export function lessonOutline(lesson: PublicLesson): OutlineSection[] {
  const exercisesOf = (section: Section): OutlinePage[] =>
    lesson.exercises
      .filter((set) => set.section === section)
      .map((set) => ({ kind: 'exercise', id: set.id, title: set.title, set }))
  const info = (kind: PageKind, title: string): OutlinePage[] => [
    { kind, id: kind, title } as OutlinePage,
  ]

  const sections: OutlineSection[] = [
    section('start', 'Початок', [
      ...info('overview', 'Огляд уроку'),
      ...(lesson.warmUp ? info('warm-up', 'Розминка') : []),
    ]),
    section('review', 'Повторення', exercisesOf('review')),
    section('grammar', 'Граматика', [
      ...lesson.grammar.points.map((point, index): OutlinePage => ({
        kind: 'rule',
        id: rulePageId(index + 1),
        title: point.title,
        point,
        number: index + 1,
      })),
      ...info('cheat-sheet', 'Шпаргалка'),
    ]),
    section('words', 'Слова', [
      ...info('words', 'Нові слова'),
      ...exercisesOf('words'),
    ]),
    section(
      'grammar-practice',
      'Граматика на практиці',
      exercisesOf('grammar'),
    ),
    section('reading', 'Читання', [
      ...info('reading', 'Текст'),
      ...exercisesOf('reading'),
    ]),
    section('dialogue', 'Діалог', [
      ...exercisesOf('listening'),
      ...(lesson.dialogue ? info('dialogue', 'Текст діалогу') : []),
      ...exercisesOf('dialogue'),
    ]),
    section('practice', 'Практика', exercisesOf('practice')),
    section('test', 'Перевір себе', info('test', 'Тест')),
    {
      ...section('extra', 'Додатково', exercisesOf('extra')),
      isOptional: true,
    },
  ]
  return sections.filter(({ pages }) => pages.length > 0)
}

export function outlinePages(outline: OutlineSection[]): OutlinePage[] {
  return outline.flatMap(({ pages }) => pages)
}

export function requiredPages(outline: OutlineSection[]): OutlinePage[] {
  return outline
    .filter(({ isOptional }) => !isOptional)
    .flatMap(({ pages }) => pages)
}

export function sectionOf(
  outline: OutlineSection[],
  pageId: string,
): OutlineSection | undefined {
  return outline.find(({ pages }) => pages.some(({ id }) => id === pageId))
}

function section(
  id: string,
  title: string,
  pages: OutlinePage[],
): OutlineSection {
  return { id, title, isOptional: false, pages }
}
