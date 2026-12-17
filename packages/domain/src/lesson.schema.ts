// Format description: docs/lesson-format.md
import { z } from 'zod'
import { hasUnclosedEmphasis } from './emphasis.js'
import { wordRefs } from './reading-text.js'

export const GAP = '___'
export const MIN_TEST_ITEMS = 8

const NonEmpty = z.string().min(1)
export const LessonId = z.string().regex(/^(a1|a2|b1|b2)-u\d{2}-l\d{2}$/)
export const WordId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)

export const Level = z.enum(['A1', 'A2', 'B1', 'B2'])
export type Level = z.infer<typeof Level>
export const PartOfSpeech = z.enum([
  'noun',
  'verb',
  'adj',
  'adv',
  'pron',
  'prep',
  'conj',
  'det',
  'num',
  'interj',
  'phrase',
])
export type PartOfSpeech = z.infer<typeof PartOfSpeech>

export const Lang = z.enum(['en', 'uk'])
export type Lang = z.infer<typeof Lang>

export const Example = z.strictObject({ en: NonEmpty, uk: NonEmpty })
export type Example = z.infer<typeof Example>

export const Word = z.strictObject({
  id: WordId,
  word: NonEmpty,
  partOfSpeech: PartOfSpeech,
  translation: NonEmpty,
  ipa: NonEmpty,
  example: Example,
  note: NonEmpty.nullish(),
  audio: z.string().nullish(),
  image: z.string().nullish(),
})
export type Word = z.infer<typeof Word>

export const GrammarTable = z
  .strictObject({
    caption: z.string().min(1).nullish(),
    head: z.array(NonEmpty).min(2),
    rows: z.array(z.array(z.string())).min(1),
  })
  .superRefine((table, ctx) => {
    const width = table.head.length
    report(
      ctx,
      table.rows
        .filter((row) => row.length !== width)
        .map(
          (row) =>
            `table row "${row.join(' | ')}" has ${row.length} cells, the head has ${width}`,
        ),
    )
  })
export type GrammarTable = z.infer<typeof GrammarTable>

export const GRAMMAR_NOTE_KINDS = [
  'ukrainian',
  'attention',
  'remember',
] as const
export const GrammarNote = z.strictObject({
  kind: z.enum(GRAMMAR_NOTE_KINDS),
  text: NonEmpty,
})
export type GrammarNote = z.infer<typeof GrammarNote>

export const GrammarPoint = z.strictObject({
  title: NonEmpty,
  explanation: z.array(NonEmpty).min(1),
  tables: z.array(GrammarTable).default([]),
  examples: z.array(Example).default([]),
  notes: z.array(GrammarNote).default([]),
})
export type GrammarPoint = z.infer<typeof GrammarPoint>

const CommonMistake = z.strictObject({
  wrong: NonEmpty,
  right: NonEmpty,
  note: NonEmpty,
})

export const Grammar = z
  .strictObject({
    topic: NonEmpty,
    summary: NonEmpty,
    points: z.array(GrammarPoint).min(1).max(8),
    cheatSheet: GrammarTable,
    commonMistakes: z.array(CommonMistake).default([]),
    tip: z.string().nullish(),
  })
  .superRefine((grammar, ctx) => {
    report(
      ctx,
      grammarTexts(grammar)
        .filter(hasUnclosedEmphasis)
        .map((text) => `unclosed ** in "${text}"`),
    )
  })
export type Grammar = z.infer<typeof Grammar>

export const Option = z.strictObject({ id: NonEmpty, text: NonEmpty })
export type Option = z.infer<typeof Option>

export const SECTIONS = [
  'review',
  'grammar',
  'words',
  'reading',
  'listening',
  'dialogue',
  'practice',
  'test',
  'extra',
] as const
export const Section = z.enum(SECTIONS)
export type Section = z.infer<typeof Section>

const Explanation = z.string().min(1).nullish()

// `answer` is an option id, not an index: options get shuffled.
const ChooseItem = z
  .strictObject({
    prompt: NonEmpty,
    options: z.array(Option).min(2).max(5),
    answer: NonEmpty,
    explanation: Explanation,
  })
  .superRefine((item, ctx) => {
    const optionIds = item.options.map((option) => option.id)
    report(ctx, duplicates('option id', optionIds))
    if (!optionIds.includes(item.answer)) {
      report(ctx, [
        `answer "${item.answer}" is not one of the options: ${optionIds.join(', ')}`,
      ])
    }
  })

const TrueFalseItem = z.strictObject({
  statement: NonEmpty,
  answer: z.boolean(),
  explanation: Explanation,
})

const MatchItem = z.strictObject({
  left: NonEmpty,
  right: NonEmpty,
  explanation: Explanation,
})

const FillGapItem = z
  .strictObject({
    sentence: NonEmpty,
    hint: z.string().nullish(),
    accepted: z.array(NonEmpty).min(1),
    explanation: Explanation,
  })
  .superRefine((item, ctx) => {
    if (item.sentence.split(GAP).length !== 2) {
      report(ctx, [`sentence must contain exactly one "${GAP}"`])
    }
  })

const WriteSentenceItem = z.strictObject({
  prompt: NonEmpty,
  cue: z.string().nullish(),
  accepted: z.array(NonEmpty).min(1),
  explanation: Explanation,
})

const BuildSentenceItem = z
  .strictObject({
    uk: NonEmpty,
    answer: NonEmpty,
    alternatives: z.array(NonEmpty).default([]),
    explanation: Explanation,
  })
  .superRefine((item, ctx) => {
    const expected = sortedWords(item.answer)
    for (const alternative of item.alternatives) {
      if (sortedWords(alternative) !== expected) {
        report(ctx, [
          `alternative "${alternative}" must use the answer's words`,
        ])
      }
    }
  })

const OrderItem = z
  .strictObject({
    lines: z.array(NonEmpty).min(3).max(10),
    explanation: Explanation,
  })
  .superRefine((item, ctx) => {
    report(ctx, duplicates('line', item.lines))
  })

const CategorizeItem = z.strictObject({
  text: NonEmpty,
  group: NonEmpty,
  explanation: Explanation,
})

const PersonalItem = z.strictObject({
  prompt: NonEmpty,
  starter: z.string().nullish(),
  sample: NonEmpty,
  explanation: Explanation,
})

const setFields = {
  section: Section,
  title: NonEmpty,
  instruction: NonEmpty,
}

function items<T extends z.ZodType>(item: T) {
  return z.array(item).min(1).max(12)
}

const ChooseSet = z.strictObject({
  ...setFields,
  type: z.literal('choose'),
  promptLang: Lang.default('en'),
  optionsLang: Lang.default('en'),
  items: items(ChooseItem),
})

const TrueFalseSet = z.strictObject({
  ...setFields,
  type: z.literal('true_false'),
  items: items(TrueFalseItem),
})

const MatchSet = z
  .strictObject({
    ...setFields,
    type: z.literal('match'),
    items: z.array(MatchItem).min(3).max(8),
  })
  .superRefine((set, ctx) => {
    report(
      ctx,
      duplicates(
        'left side',
        set.items.map(({ left }) => left),
      ),
    )
    report(
      ctx,
      duplicates(
        'right side',
        set.items.map(({ right }) => right),
      ),
    )
  })

const FillGapSet = z.strictObject({
  ...setFields,
  type: z.literal('fill_gap'),
  bank: z.boolean().default(false),
  items: items(FillGapItem),
})

const WriteSentenceSet = z
  .strictObject({
    ...setFields,
    type: z.literal('write_sentence'),
    promptLang: Lang.default('uk'),
    prefill: z.boolean().default(false),
    items: items(WriteSentenceItem),
  })
  .superRefine((set, ctx) => {
    if (!set.prefill) return
    for (const { prompt, accepted } of set.items) {
      if (accepted.includes(prompt)) {
        report(ctx, [`prefilled prompt "${prompt}" is already an answer`])
      }
    }
  })

const BuildSentenceSet = z.strictObject({
  ...setFields,
  type: z.literal('build_sentence'),
  items: items(BuildSentenceItem),
})

const OrderSet = z.strictObject({
  ...setFields,
  type: z.literal('order'),
  items: z.array(OrderItem).min(1).max(3),
})

const CategorizeSet = z
  .strictObject({
    ...setFields,
    type: z.literal('categorize'),
    groups: z
      .array(z.strictObject({ id: NonEmpty, title: NonEmpty }))
      .min(2)
      .max(4),
    items: items(CategorizeItem),
  })
  .superRefine((set, ctx) => {
    const groupIds = set.groups.map(({ id }) => id)
    report(ctx, duplicates('group id', groupIds))
    const used = new Set(set.items.map(({ group }) => group))
    for (const group of used) {
      if (!groupIds.includes(group)) {
        report(ctx, [`group "${group}" is not one of: ${groupIds.join(', ')}`])
      }
    }
    for (const id of groupIds.filter((groupId) => !used.has(groupId))) {
      report(ctx, [`group "${id}" has no items`])
    }
  })

const PersonalSet = z.strictObject({
  ...setFields,
  type: z.literal('personal'),
  items: items(PersonalItem),
})

export const ExerciseSet = z.discriminatedUnion('type', [
  ChooseSet,
  TrueFalseSet,
  MatchSet,
  FillGapSet,
  WriteSentenceSet,
  BuildSentenceSet,
  OrderSet,
  CategorizeSet,
  PersonalSet,
])
export type ExerciseSet = z.infer<typeof ExerciseSet>
export type ExerciseType = ExerciseSet['type']

const Dialogue = z.strictObject({
  title: NonEmpty,
  situation: NonEmpty,
  lines: z
    .array(z.strictObject({ speaker: NonEmpty, text: NonEmpty, uk: NonEmpty }))
    .min(4),
  phrases: z.array(Example).default([]),
})

export const Lesson = z
  .strictObject({
    id: LessonId,
    level: Level,
    unit: z.int().min(1).max(12),
    lesson: z.int().min(1).max(4),
    title: NonEmpty,
    intro: NonEmpty,
    minutes: z.int().min(10).max(180),
    goals: z.array(NonEmpty).min(1).max(6),
    studyTip: NonEmpty,
    warmUp: z
      .strictObject({ questions: z.array(Example).min(1).max(5) })
      .nullish(),
    newWords: z.array(Word).min(1),
    reviewWords: z.array(WordId).default([]),
    grammar: Grammar,
    reading: z.strictObject({ title: NonEmpty, text: NonEmpty }),
    dialogue: Dialogue.nullish(),
    exercises: z.array(ExerciseSet).min(1),
  })
  .superRefine((lesson, ctx) => {
    const expectedId = lessonId(lesson.level, lesson.unit, lesson.lesson)
    if (lesson.id !== expectedId) {
      report(ctx, [
        `id "${lesson.id}" does not match level/unit/lesson (expected "${expectedId}")`,
      ])
    }

    const newIds = lesson.newWords.map((word) => word.id)
    report(ctx, duplicates('word id', [...newIds, ...lesson.reviewWords]))

    const known = new Set([...newIds, ...lesson.reviewWords])
    const referenced = [
      ...wordRefs(lesson.reading.text),
      ...(lesson.dialogue?.lines ?? []).flatMap(({ text }) => wordRefs(text)),
    ]
    const unknown = [
      ...new Set(referenced.filter((id) => !known.has(id))),
    ].sort()
    if (unknown.length > 0) {
      report(ctx, [
        `unknown word ids (not in newWords or reviewWords): ${unknown.join(', ')}`,
      ])
    }

    const testSets = lesson.exercises.filter(
      ({ section }) => section === 'test',
    )
    const testItems = testSets.reduce(
      (count, set) => count + set.items.length,
      0,
    )
    if (testItems < MIN_TEST_ITEMS) {
      report(ctx, [
        `the test needs at least ${MIN_TEST_ITEMS} items, found ${testItems}`,
      ])
    }
    if (testSets.some(({ type }) => type === 'personal')) {
      report(ctx, [
        'the test can\'t have "personal" sets: they have no right answer',
      ])
    }

    const hasListening = lesson.exercises.some(
      ({ section }) => section === 'listening',
    )
    if (hasListening && !lesson.dialogue) {
      report(ctx, ['"listening" sets need a dialogue to listen to'])
    }
  })
export type Lesson = z.infer<typeof Lesson>

export function lessonId(level: string, unit: number, lesson: number): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${level.toLowerCase()}-u${pad(unit)}-l${pad(lesson)}`
}

function sortedWords(sentence: string): string {
  return sentence.toLowerCase().split(/\s+/).sort().join(' ')
}

function duplicates(what: string, values: string[]): string[] {
  const seen = new Set<string>()
  const repeated = new Set<string>()
  for (const value of values) {
    if (seen.has(value)) {
      repeated.add(value)
    }
    seen.add(value)
  }
  return repeated.size > 0
    ? [`duplicate ${what}: ${[...repeated].sort().join(', ')}`]
    : []
}

function report(ctx: z.RefinementCtx, messages: string[]): void {
  for (const message of messages) {
    ctx.addIssue({ code: 'custom', message })
  }
}

function grammarTexts(grammar: {
  summary: string
  points: GrammarPoint[]
  cheatSheet: GrammarTable
  commonMistakes: z.infer<typeof CommonMistake>[]
  tip?: string | null
}): string[] {
  const tableTexts = (table: GrammarTable) => [
    ...(table.caption ? [table.caption] : []),
    ...table.head,
    ...table.rows.flat(),
  ]
  return [
    grammar.summary,
    ...grammar.points.flatMap((point) => [
      point.title,
      ...point.explanation,
      ...point.tables.flatMap(tableTexts),
      ...point.examples.flatMap(({ en, uk }) => [en, uk]),
      ...point.notes.map(({ text }) => text),
    ]),
    ...tableTexts(grammar.cheatSheet),
    ...grammar.commonMistakes.flatMap(({ wrong, right, note }) => [
      wrong,
      right,
      note,
    ]),
    ...(grammar.tip ? [grammar.tip] : []),
  ]
}
