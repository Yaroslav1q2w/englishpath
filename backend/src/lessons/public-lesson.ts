import {
  type ExerciseSet,
  type Lesson,
  type LessonSummary,
  type PublicExerciseSet,
  type PublicLesson,
  type Word,
  itemId,
  lessonSets,
  sentenceWords,
} from '@englishpath/domain'

export function toPublicLesson(
  lesson: Lesson,
  reviewWords: Word[],
): PublicLesson {
  return {
    id: lesson.id,
    level: lesson.level,
    unit: lesson.unit,
    lesson: lesson.lesson,
    title: lesson.title,
    intro: lesson.intro,
    minutes: lesson.minutes,
    goals: lesson.goals,
    studyTip: lesson.studyTip,
    warmUp: lesson.warmUp ?? null,
    newWords: lesson.newWords,
    reviewWords,
    grammar: lesson.grammar,
    reading: lesson.reading,
    dialogue: lesson.dialogue ?? null,
    exercises: lessonSets(lesson).map(({ id, set }) => toPublicSet(id, set)),
  }
}

export function toLessonSummary(lesson: Lesson): LessonSummary {
  return {
    id: lesson.id,
    level: lesson.level,
    unit: lesson.unit,
    lesson: lesson.lesson,
    title: lesson.title,
    intro: lesson.intro,
    minutes: lesson.minutes,
    wordCount: lesson.newWords.length,
    exerciseCount: lesson.exercises.filter(({ section }) => section !== 'test')
      .length,
  }
}

export function toPublicSet(id: string, set: ExerciseSet): PublicExerciseSet {
  const fields = {
    id,
    section: set.section,
    title: set.title,
    instruction: set.instruction,
  }
  switch (set.type) {
    case 'choose':
      return {
        ...fields,
        type: set.type,
        promptLang: set.promptLang,
        optionsLang: set.optionsLang,
        items: set.items.map(({ prompt, options }, index) => ({
          id: itemId(index),
          prompt,
          options,
        })),
      }
    case 'true_false':
      return {
        ...fields,
        type: set.type,
        items: set.items.map(({ statement }, index) => ({
          id: itemId(index),
          statement,
        })),
      }
    case 'match':
      return {
        ...fields,
        type: set.type,
        rights: hideOrder(set.items.map(({ right }) => right)),
        items: set.items.map(({ left }, index) => ({
          id: itemId(index),
          left,
        })),
      }
    case 'fill_gap':
      return {
        ...fields,
        type: set.type,
        bank: set.bank
          ? sorted(set.items.map(({ accepted }) => accepted[0]))
          : [],
        items: set.items.map(({ sentence, hint }, index) => ({
          id: itemId(index),
          sentence,
          hint,
        })),
      }
    case 'write_sentence':
      return {
        ...fields,
        type: set.type,
        promptLang: set.promptLang,
        prefill: set.prefill,
        items: set.items.map(({ prompt, cue }, index) => ({
          id: itemId(index),
          prompt,
          cue,
        })),
      }
    case 'build_sentence':
      return {
        ...fields,
        type: set.type,
        items: set.items.map(({ uk, answer }, index) => ({
          id: itemId(index),
          uk,
          words: hideOrder(sentenceWords(answer)),
        })),
      }
    case 'order':
      return {
        ...fields,
        type: set.type,
        items: set.items.map(({ lines }, index) => ({
          id: itemId(index),
          lines: hideOrder(lines),
        })),
      }
    case 'categorize':
      return {
        ...fields,
        type: set.type,
        groups: set.groups,
        items: set.items.map(({ text }, index) => ({
          id: itemId(index),
          text,
        })),
      }
    case 'personal':
      return {
        ...fields,
        type: set.type,
        items: set.items.map(({ prompt, starter }, index) => ({
          id: itemId(index),
          prompt,
          starter,
        })),
      }
  }
}

// Alphabetical rather than random, so the response can be cached.
// A rotation of the alphabetical order: stable between requests, and the one
// that leaves the fewest values where the answer has them.
export function hideOrder(values: string[]): string[] {
  const alphabetical = sorted(values)
  const inPlace = (order: string[]) =>
    order.filter((value, index) => value === values[index]).length
  return alphabetical
    .map((_, shift) => [
      ...alphabetical.slice(shift),
      ...alphabetical.slice(0, shift),
    ])
    .reduce(
      (best, order) => (inPlace(order) < inPlace(best) ? order : best),
      alphabetical,
    )
}

function sorted(values: string[]): string[] {
  return [...values].sort((a, b) => a.localeCompare(b, 'en'))
}
