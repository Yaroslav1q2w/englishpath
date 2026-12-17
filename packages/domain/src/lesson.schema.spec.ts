import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { lessonFixture } from './lesson.fixture.js'
import { Lesson, PartOfSpeech, lessonId } from './lesson.schema.js'

type RawLesson = Record<string, any>

function brokenLesson(breakIt: (lesson: RawLesson) => void): RawLesson {
  const lesson = lessonFixture()
  breakIt(lesson)
  return lesson
}

function errorMessages(data: unknown): string[] {
  const result = Lesson.safeParse(data)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('Lesson schema', () => {
  it.each(['lesson-01', 'lesson-02'])(
    'accepts the real lesson a2/unit-01/%s',
    async (file) => {
      const path = join(
        import.meta.dirname,
        `../../../content/a2/unit-01/${file}.json`,
      )
      const data: unknown = JSON.parse(await readFile(path, 'utf-8'))

      expect(errorMessages(data)).toEqual([])
    },
  )

  it('accepts a lesson with one exercise of every type', () => {
    const lesson = Lesson.parse(lessonFixture())

    expect(new Set(lesson.exercises.map(({ type }) => type)).size).toBe(9)
  })

  it('fills in defaults for optional fields', () => {
    const lesson = Lesson.parse(
      brokenLesson((l) => {
        delete l.reviewWords
        delete l.exercises[0].optionsLang
      }),
    )

    expect(lesson.reviewWords).toEqual([])
    expect(lesson.grammar.commonMistakes).toEqual([])
    expect(lesson.exercises[0]).toMatchObject({
      promptLang: 'en',
      optionsLang: 'en',
    })
  })

  it.each([
    {
      problem: 'a choice answer is not one of the options',
      breakIt: (l: RawLesson) => {
        l.exercises[0].items[0].answer = 'z'
      },
      message: 'is not one of the options',
    },
    {
      problem: 'reading text links an unknown word',
      breakIt: (l: RawLesson) => {
        l.reading.text += ' [walk](walk-verb)'
      },
      message: 'unknown word ids',
    },
    {
      problem: 'a dialogue line links an unknown word',
      breakIt: (l: RawLesson) => {
        l.dialogue.lines[1].text = 'I [walk](walk-verb).'
      },
      message: 'unknown word ids',
    },
    {
      problem: 'a match has the same right side twice',
      breakIt: (l: RawLesson) => {
        l.exercises[1].items[1].right = 'зайнятий'
      },
      message: 'duplicate right side',
    },
    {
      problem: 'an item is put into an unknown group',
      breakIt: (l: RawLesson) => {
        l.exercises[2].items[1].group = 'noun'
      },
      message: 'is not one of',
    },
    {
      problem: 'a group has no items',
      breakIt: (l: RawLesson) => {
        l.exercises[2].items[1].group = 'verb'
      },
      message: 'has no items',
    },
    {
      problem: 'a fill_gap sentence has two gaps',
      breakIt: (l: RawLesson) => {
        l.exercises[3].items[0].sentence = 'I ___ and ___ every day.'
      },
      message: 'exactly one',
    },
    {
      problem: 'a prefilled sentence is already the answer',
      breakIt: (l: RawLesson) => {
        l.exercises[4].items[0].accepted.push('She cook.')
      },
      message: 'is already an answer',
    },
    {
      problem: 'an order has the same line twice',
      breakIt: (l: RawLesson) => {
        l.exercises[6].items[0].lines.push('Hi!')
      },
      message: 'duplicate line',
    },
    {
      problem: 'a build_sentence alternative uses other words',
      breakIt: (l: RawLesson) => {
        l.exercises[7].items[0].alternatives = ['I cook at home']
      },
      message: "must use the answer's words",
    },
    {
      problem: 'the test is too short',
      breakIt: (l: RawLesson) => {
        l.exercises[8].items.length = 7
      },
      message: 'the test needs at least 8 items, found 7',
    },
    {
      problem: 'a grammar table row misses a cell',
      breakIt: (l: RawLesson) => {
        l.grammar.points[0].tables[0].rows[1].pop()
      },
      message: 'has 1 cells, the head has 2',
    },
    {
      problem: 'a grammar text has an unclosed highlight',
      breakIt: (l: RawLesson) => {
        l.grammar.points[0].examples[0].en = 'He cook**s.'
      },
      message: 'unclosed ** in "He cook**s."',
    },
    {
      problem: 'a grammar note has an unknown kind',
      breakIt: (l: RawLesson) => {
        l.grammar.points[0].notes[0].kind = 'fun-fact'
      },
      message: 'Invalid option',
    },
    {
      problem: 'an exercise has an unknown section',
      breakIt: (l: RawLesson) => {
        l.exercises[0].section = 'homework'
      },
      message: 'Invalid option',
    },
    {
      problem: 'an exercise has an unknown type',
      breakIt: (l: RawLesson) => {
        l.exercises[0].type = 'quiz'
      },
      message: 'Invalid discriminator value',
    },
    {
      problem: 'the same word is listed twice',
      breakIt: (l: RawLesson) => {
        l.newWords.push(l.newWords[0])
      },
      message: 'duplicate word id',
    },
    {
      problem: 'there is a typo in a key',
      breakIt: (l: RawLesson) => {
        l.titel = l.title
      },
      message: 'Unrecognized key',
    },
    {
      problem: 'the id does not match level/unit/lesson',
      breakIt: (l: RawLesson) => {
        l.unit = 2
      },
      message: 'does not match level/unit/lesson',
    },
    {
      problem: 'the time of the lesson is missing',
      breakIt: (l: RawLesson) => {
        delete l.minutes
      },
      message: 'expected number',
    },
    {
      problem: 'the test has an answer about yourself',
      breakIt: (l: RawLesson) => {
        const personal = l.exercises.find(
          ({ type }: RawLesson) => type === 'personal',
        )
        personal.section = 'test'
      },
      message: 'the test can\'t have "personal" sets',
    },
    {
      problem: 'there is listening without a dialogue',
      breakIt: (l: RawLesson) => {
        delete l.dialogue
      },
      message: '"listening" sets need a dialogue',
    },
  ])('rejects a lesson when $problem', ({ breakIt, message }) => {
    const messages = errorMessages(brokenLesson(breakIt))

    expect(messages.some((m) => m.includes(message))).toBe(true)
  })
})

describe('PartOfSpeech', () => {
  it.each(['num', 'interj'])('accepts "%s"', (partOfSpeech) => {
    expect(PartOfSpeech.safeParse(partOfSpeech).success).toBe(true)
  })
})

describe('lessonId', () => {
  it('pads unit and lesson numbers', () => {
    expect(lessonId('A2', 1, 4)).toBe('a2-u01-l04')
    expect(lessonId('B1', 12, 1)).toBe('b1-u12-l01')
  })
})
