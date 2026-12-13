import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Lesson } from './lesson.schema.js'
import { Answer, lessonTasks } from './task.js'

const lesson = Lesson.parse(
  JSON.parse(
    await readFile(
      join(import.meta.dirname, '../../../content/a2/unit-01/lesson-01.json'),
      'utf-8',
    ),
  ),
)

describe('lessonTasks', () => {
  it('lists reading questions first, then exercises', () => {
    const taskIds = lessonTasks(lesson).map(({ taskId }) => taskId)

    expect(taskIds).toHaveLength(11)
    expect(taskIds.slice(0, 4)).toEqual([
      'reading:q1',
      'reading:q2',
      'reading:q3',
      'exercise:e1',
    ])
  })

  it('gives every task a unique id', () => {
    const taskIds = lessonTasks(lesson).map(({ taskId }) => taskId)

    expect(new Set(taskIds).size).toBe(taskIds.length)
  })
})

describe('Answer schema', () => {
  it('accepts an answer of a known type', () => {
    const answer = { type: 'fill_gap', text: 'works' }

    expect(Answer.parse(answer)).toEqual(answer)
  })

  it('rejects an answer of an unknown type', () => {
    const result = Answer.safeParse({ type: 'quiz', text: 'works' })

    expect(result.success).toBe(false)
  })
})
