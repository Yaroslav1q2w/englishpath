import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CONTENT_DIR } from '../content/lesson-files.js'
import { LessonsRepository } from './lessons.repository.js'

describe('LessonsRepository', () => {
  let dir: string
  let repository: LessonsRepository

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'englishpath-'))
    await cp(CONTENT_DIR, dir, { recursive: true })
    repository = new LessonsRepository()
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('finds words introduced in other lessons, in the given order', async () => {
    await repository.load(dir)

    const words = await repository.findWords(['shy-adj', 'usually-adv'])

    expect(words.map((word) => word.word)).toEqual(['shy', 'usually'])
  })

  it('returns null for an unknown lesson', async () => {
    await repository.load(dir)

    expect(await repository.findById('a2-u09-l01')).toBeNull()
  })

  it('refuses to load a broken lesson and names the file', async () => {
    const path = join(dir, 'a2', 'unit-01', 'lesson-01.json')
    const text = await readFile(path, 'utf-8')
    await writeFile(path, text.replace('"title"', '"titel"'))

    await expect(repository.load(dir)).rejects.toThrow('lesson-01.json')
  })
})
