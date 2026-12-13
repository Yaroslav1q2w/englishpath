/**
 * Zod schema for lesson files in content/. Format description: docs/lesson-format.md.
 * Each schema has a type with the same name: `Lesson` (schema) and `Lesson` (type).
 */
import { z } from 'zod'

export const GAP = '___'
/** A clickable word in a reading text: [worked](work-verb) */
const WORD_REF = /\[([^\]]+)\]\(([^)]+)\)/g

const NonEmpty = z.string().min(1)
const LessonId = z.string().regex(/^(a1|a2|b1|b2)-u\d{2}-l\d{2}$/)
const WordId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)

const Level = z.enum(['A1', 'A2', 'B1', 'B2'])
const PartOfSpeech = z.enum([
  'noun',
  'verb',
  'adj',
  'adv',
  'pron',
  'prep',
  'conj',
  'det',
  'phrase',
])

const Example = z.strictObject({ en: NonEmpty, uk: NonEmpty })

export const Word = z.strictObject({
  id: WordId,
  word: NonEmpty,
  partOfSpeech: PartOfSpeech,
  translation: NonEmpty,
  ipa: NonEmpty,
  example: Example,
  audio: z.string().nullish(),
  image: z.string().nullish(),
})
export type Word = z.infer<typeof Word>

const Grammar = z.strictObject({
  topic: NonEmpty,
  summary: NonEmpty,
  usage: z.array(NonEmpty).min(1),
  formation: z
    .array(
      z.strictObject({ label: NonEmpty, pattern: NonEmpty, example: Example }),
    )
    .min(1),
  examples: z.array(Example).min(1),
  commonMistakes: z
    .array(z.strictObject({ wrong: NonEmpty, right: NonEmpty, note: NonEmpty }))
    .default([]),
  tip: z.string().nullish(),
})

const Option = z.strictObject({ id: NonEmpty, text: NonEmpty })

/** Fields of a question with options. `answer` is an option id, not an index: options get shuffled. */
const choiceFields = {
  options: z.array(Option).min(2),
  answer: NonEmpty,
}

function refineChoice(
  choice: { options: { id: string }[]; answer: string },
  ctx: z.RefinementCtx,
): void {
  const optionIds = choice.options.map((option) => option.id)
  report(ctx, duplicates('option id', optionIds))
  if (!optionIds.includes(choice.answer)) {
    report(ctx, [
      `answer "${choice.answer}" is not one of the options: ${optionIds.join(', ')}`,
    ])
  }
}

export const ReadingQuestion = z
  .strictObject({ id: NonEmpty, question: NonEmpty, ...choiceFields })
  .superRefine(refineChoice)

export type ReadingQuestion = z.infer<typeof ReadingQuestion>

const Reading = z.strictObject({
  title: NonEmpty,
  text: NonEmpty,
  questions: z.array(ReadingQuestion).min(1),
})

const ChooseTranslation = z
  .strictObject({
    type: z.literal('choose_translation'),
    id: NonEmpty,
    wordId: WordId,
    ...choiceFields,
  })
  .superRefine(refineChoice)

const MatchPairs = z.strictObject({
  type: z.literal('match_pairs'),
  id: NonEmpty,
  wordIds: z.array(WordId).min(3).max(6),
})

const FillGap = z
  .strictObject({
    type: z.literal('fill_gap'),
    id: NonEmpty,
    sentence: NonEmpty,
    hint: z.string().nullish(),
    accepted: z.array(NonEmpty).min(1),
  })
  .superRefine((exercise, ctx) => {
    if (exercise.sentence.split(GAP).length !== 2) {
      report(ctx, [`sentence must contain exactly one "${GAP}"`])
    }
  })

const BuildSentence = z
  .strictObject({
    type: z.literal('build_sentence'),
    id: NonEmpty,
    uk: NonEmpty,
    answer: NonEmpty,
    alternatives: z.array(NonEmpty).default([]),
  })
  .superRefine((exercise, ctx) => {
    const expected = sortedWords(exercise.answer)
    for (const alternative of exercise.alternatives) {
      if (sortedWords(alternative) !== expected) {
        report(ctx, [
          `alternative "${alternative}" must use the answer's words`,
        ])
      }
    }
  })

export const Exercise = z.discriminatedUnion('type', [
  ChooseTranslation,
  MatchPairs,
  FillGap,
  BuildSentence,
])
export type Exercise = z.infer<typeof Exercise>

export const Lesson = z
  .strictObject({
    id: LessonId,
    level: Level,
    unit: z.int().min(1).max(12),
    lesson: z.int().min(1).max(4),
    title: NonEmpty,
    intro: NonEmpty,
    studyTip: NonEmpty,
    newWords: z.array(Word).min(1),
    reviewWords: z.array(WordId).default([]),
    grammar: Grammar,
    reading: Reading,
    exercises: z.array(Exercise).min(1),
    writingTask: z.string().nullish(),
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
    report(
      ctx,
      duplicates(
        'exercise id',
        lesson.exercises.map((exercise) => exercise.id),
      ),
    )
    report(
      ctx,
      duplicates(
        'question id',
        lesson.reading.questions.map((question) => question.id),
      ),
    )

    const known = new Set([...newIds, ...lesson.reviewWords])
    const referenced = [
      ...wordRefs(lesson.reading.text),
      ...lesson.exercises.flatMap(exerciseWordRefs),
    ]
    const unknown = [
      ...new Set(referenced.filter((id) => !known.has(id))),
    ].sort()
    if (unknown.length > 0) {
      report(ctx, [
        `unknown word ids (not in newWords or reviewWords): ${unknown.join(', ')}`,
      ])
    }
  })
export type Lesson = z.infer<typeof Lesson>

/** Lesson id from its position in the course: ('A2', 1, 1) -> 'a2-u01-l01'. */
export function lessonId(level: string, unit: number, lesson: number): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${level.toLowerCase()}-u${pad(unit)}-l${pad(lesson)}`
}

/** Word ids referenced in a reading text: '[worked](work-verb)' -> 'work-verb'. */
export function wordRefs(text: string): string[] {
  return [...text.matchAll(WORD_REF)].map((match) => match[2])
}

function exerciseWordRefs(exercise: Exercise): string[] {
  switch (exercise.type) {
    case 'choose_translation':
      return [exercise.wordId]
    case 'match_pairs':
      return exercise.wordIds
    default:
      return []
  }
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
