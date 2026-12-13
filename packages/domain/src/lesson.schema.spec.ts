import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Lesson, lessonId, wordRefs } from './lesson.schema.js'

const LESSON_PATH = join(
  import.meta.dirname,
  '../../../content/a2/unit-01/lesson-01.json',
)
const validLesson: Record<string, any> = JSON.parse(
  await readFile(LESSON_PATH, 'utf-8'),
)

/** A copy of the real lesson with one thing broken. The original stays untouched. */
function brokenLesson(
  breakIt: (lesson: Record<string, any>) => void,
): Record<string, any> {
  const copy = structuredClone(validLesson)
  breakIt(copy)
  return copy
}

function errorMessages(data: unknown): string[] {
  const result = Lesson.safeParse(data)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('Lesson schema', () => {
  it('accepts the real lesson a2-u01-l01', () => {
    const lesson = Lesson.parse(validLesson)

    expect(lesson.id).toBe('a2-u01-l01')
    expect(lesson.newWords).toHaveLength(10)
  })

  it('fills in defaults for optional lists', () => {
    const lesson = Lesson.parse(
      brokenLesson((l) => {
        delete l.reviewWords
      }),
    )

    expect(lesson.reviewWords).toEqual([])
  })

  it.each([
    {
      problem: 'answer is not one of the options',
      breakIt: (l: Record<string, any>) => {
        l.exercises[0].answer = 'z'
      },
      message: 'is not one of the options',
    },
    {
      problem: 'reading text links an unknown word',
      breakIt: (l: Record<string, any>) => {
        l.reading.text += ' [walk](walk-verb)'
      },
      message: 'unknown word ids',
    },
    {
      problem: 'exercise links an unknown word',
      breakIt: (l: Record<string, any>) => {
        l.exercises[0].wordId = 'walk-verb'
      },
      message: 'unknown word ids',
    },
    {
      problem: 'typo in a key',
      breakIt: (l: Record<string, any>) => {
        l.titel = l.title
      },
      message: 'Unrecognized key',
    },
    {
      problem: 'unknown exercise type',
      breakIt: (l: Record<string, any>) => {
        l.exercises[0].type = 'quiz'
      },
      message: 'Invalid discriminator value',
    },
    {
      problem: 'fill_gap sentence has two gaps',
      breakIt: (l: Record<string, any>) => {
        l.exercises[3].sentence = 'I ___ and ___ every day.'
      },
      message: 'exactly one',
    },
    {
      problem: 'build_sentence alternative uses other words',
      breakIt: (l: Record<string, any>) => {
        l.exercises[7].alternatives = ['I cook at home']
      },
      message: "must use the answer's words",
    },
    {
      problem: 'the same word is listed twice',
      breakIt: (l: Record<string, any>) => {
        l.newWords.push(l.newWords[0])
      },
      message: 'duplicate word id',
    },
    {
      problem: 'id has a wrong format',
      breakIt: (l: Record<string, any>) => {
        l.id = 'lesson-1'
      },
      message: 'Invalid string',
    },
    {
      problem: 'id does not match level/unit/lesson',
      breakIt: (l: Record<string, any>) => {
        l.unit = 2
      },
      message: 'does not match level/unit/lesson',
    },
  ])('rejects a lesson when $problem', ({ breakIt, message }) => {
    const messages = errorMessages(brokenLesson(breakIt))

    expect(messages.some((m) => m.includes(message))).toBe(true)
  })
})

describe('wordRefs', () => {
  it('returns word ids linked in a text, in order', () => {
    expect(wordRefs('I [usually](usually-adv) [get up](get-up-verb).')).toEqual(
      ['usually-adv', 'get-up-verb'],
    )
  })

  it('returns an empty list for plain text', () => {
    expect(wordRefs('No links here.')).toEqual([])
  })
})

describe('lessonId', () => {
  it('pads unit and lesson numbers', () => {
    expect(lessonId('A2', 1, 4)).toBe('a2-u01-l04')
    expect(lessonId('B1', 12, 1)).toBe('b1-u12-l01')
  })
})
