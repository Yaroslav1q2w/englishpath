import { lessonFixture } from './lesson.fixture.js'
import { Lesson } from './lesson.schema.js'
import { Answer, lessonSets, lessonTasks } from './task.js'

const lesson = Lesson.parse(lessonFixture())

describe('lessonSets', () => {
  it('numbers exercises within their section', () => {
    expect(lessonSets(lesson).map(({ id }) => id)).toEqual([
      'words-1',
      'words-2',
      'words-3',
      'grammar-1',
      'grammar-2',
      'reading-1',
      'dialogue-1',
      'practice-1',
      'test-1',
      'review-1',
      'listening-1',
      'practice-2',
    ])
  })
})

describe('lessonTasks', () => {
  it('numbers items within their exercise and tags them with its type', () => {
    const tasks = lessonTasks(lesson)

    expect(tasks).toHaveLength(22)
    expect(tasks[1]).toMatchObject({
      setId: 'words-2',
      itemId: '1',
      section: 'words',
      task: { type: 'match', left: 'busy', right: 'зайнятий' },
    })
    expect(tasks.at(-1)).toMatchObject({
      setId: 'practice-2',
      itemId: '1',
      section: 'practice',
      task: { type: 'personal', sample: 'In my free time I cook.' },
    })
  })

  it('gives every item a unique key', () => {
    const keys = lessonTasks(lesson).map(
      ({ setId, itemId }) => `${setId}/${itemId}`,
    )

    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('Answer schema', () => {
  it('accepts an answer of a known type', () => {
    const answer = { type: 'true_false', value: false }

    expect(Answer.parse(answer)).toEqual(answer)
  })

  it('rejects an answer of an unknown type', () => {
    const result = Answer.safeParse({ type: 'quiz', text: 'works' })

    expect(result.success).toBe(false)
  })
})
