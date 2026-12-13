import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Lesson } from '@englishpath/domain'
import {
  CONTENT_DIR,
  checkWordReferences,
  findLessonFiles,
  lessonIdFromPath,
  validateFile,
} from './validate-content.js'

const REAL_LESSON = join(CONTENT_DIR, 'a2', 'unit-01', 'lesson-01.json')

describe('findLessonFiles', () => {
  it('finds the lessons in content/ as full paths', async () => {
    const files = await findLessonFiles(CONTENT_DIR)

    expect(files).toContain(REAL_LESSON)
  })

  it('returns an empty list for a folder without lessons', async () => {
    const files = await findLessonFiles(import.meta.dirname)

    expect(files).toEqual([])
  })
})

describe('lessonIdFromPath', () => {
  it('builds the id from level, unit and lesson folders', () => {
    expect(lessonIdFromPath('/x/content/a2/unit-03/lesson-04.json')).toBe(
      'a2-u03-l04',
    )
  })

  it('returns null for a file outside the expected layout', () => {
    expect(lessonIdFromPath('/x/content/lesson-01.json')).toBeNull()
  })
})

describe('validateFile', () => {
  let tempDir: string

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'englishpath-'))
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  /** Write a file at <tempDir>/<relativePath> and return its full path. */
  async function writeLessonFile(
    relativePath: string,
    content: string,
  ): Promise<string> {
    const path = join(tempDir, relativePath)
    await mkdir(join(path, '..'), { recursive: true })
    await writeFile(path, content)
    return path
  }

  it('accepts the real lesson', async () => {
    const result = await validateFile(REAL_LESSON)

    expect(result.ok).toBe(true)
  })

  it('reports a file that does not exist', async () => {
    const result = await validateFile(join(tempDir, 'missing.json'))

    expect(result).toEqual({
      ok: false,
      errors: [expect.stringContaining('cannot read file')],
    })
  })

  it('reports broken JSON', async () => {
    const path = await writeLessonFile('a2/unit-01/lesson-01.json', '{ "id": ')

    const result = await validateFile(path)

    expect(result).toEqual({
      ok: false,
      errors: [expect.stringContaining('invalid JSON')],
    })
  })

  it('reports schema errors with the place they happened', async () => {
    const path = await writeLessonFile(
      'a2/unit-01/lesson-01.json',
      JSON.stringify({ id: 'a2-u01-l01' }),
    )

    const result = await validateFile(path)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors).toContainEqual(expect.stringMatching(/^level: /))
    }
  })

  it('reports a lesson whose id does not match its file path', async () => {
    const path = await writeLessonFile(
      'a2/unit-01/lesson-02.json',
      await readFile(REAL_LESSON, 'utf-8'),
    )

    const result = await validateFile(path)

    expect(result).toEqual({
      ok: false,
      errors: [expect.stringContaining('expected "a2-u01-l02"')],
    })
  })
})

describe('checkWordReferences', () => {
  /** Only the fields checkWordReferences reads; the rest of a lesson does not matter here. */
  function lesson(
    id: string,
    newWords: string[],
    reviewWords: string[] = [],
  ): Lesson {
    return {
      id,
      newWords: newWords.map((wordId) => ({ id: wordId })),
      reviewWords,
    } as unknown as Lesson
  }

  it('accepts review words introduced in an earlier lesson', () => {
    const errors = checkWordReferences([
      lesson('a2-u01-l02', ['cook-verb'], ['usually-adv']),
      lesson('a2-u01-l01', ['usually-adv']),
    ])

    expect(errors).toEqual([])
  })

  it('reports a review word that no earlier lesson introduces', () => {
    const errors = checkWordReferences([
      lesson('a2-u01-l01', ['cook-verb'], ['relax-verb']),
      lesson('a2-u01-l02', ['relax-verb']),
    ])

    expect(errors).toEqual([
      'a2-u01-l01: review word "relax-verb" is not introduced in an earlier lesson',
    ])
  })

  it('reports a word introduced in two lessons', () => {
    const errors = checkWordReferences([
      lesson('a2-u01-l01', ['cook-verb']),
      lesson('a2-u02-l01', ['cook-verb']),
    ])

    expect(errors).toEqual([
      'a2-u02-l01: word "cook-verb" is already introduced in a2-u01-l01',
    ])
  })
})
