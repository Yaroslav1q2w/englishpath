/**
 * Validates every lesson file in content/: each file against the lesson schema,
 * then the rules that span lessons (where each word is introduced).
 * Run from backend/: npm run content:validate
 */
import { glob, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { Lesson, lessonId } from '@englishpath/domain'

// src/content/ (or dist/content/ after build): three levels up is the repository root
export const CONTENT_DIR = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'content',
)

/** Result of validating one file: the parsed lesson, or what is wrong with the file. */
export type FileResult =
  { ok: true; lesson: Lesson } | { ok: false; errors: string[] }

/** Return full paths of all lesson-*.json files under contentDir, sorted. */
export async function findLessonFiles(contentDir: string): Promise<string[]> {
  const files: string[] = []
  for await (const file of glob('**/lesson-*.json', { cwd: contentDir })) {
    files.push(file)
  }
  return files.sort().map((file) => join(contentDir, file))
}

/** Lesson id implied by the file location: .../a2/unit-01/lesson-01.json -> 'a2-u01-l01'. */
export function lessonIdFromPath(path: string): string | null {
  const match = /(a1|a2|b1|b2)[/\\]unit-(\d{2})[/\\]lesson-(\d{2})\.json$/.exec(
    path,
  )
  if (!match) {
    return null
  }
  const [, level, unit, lesson] = match
  return lessonId(level, Number(unit), Number(lesson))
}

/** Read, parse and validate one lesson file. */
export async function validateFile(path: string): Promise<FileResult> {
  let text: string
  try {
    text = await readFile(path, 'utf-8')
  } catch (error) {
    return { ok: false, errors: [`cannot read file: ${errorMessage(error)}`] }
  }

  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (error) {
    return { ok: false, errors: [`invalid JSON: ${errorMessage(error)}`] }
  }

  const result = Lesson.safeParse(data)
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => {
        const where = issue.path.map(String).join('.') || '(lesson)'
        return `${where}: ${issue.message}`
      }),
    }
  }

  const expectedId = lessonIdFromPath(path)
  if (expectedId === null) {
    return {
      ok: false,
      errors: ['file must be at <level>/unit-XX/lesson-XX.json'],
    }
  }
  if (result.data.id !== expectedId) {
    return {
      ok: false,
      errors: [
        `id "${result.data.id}" does not match the file path (expected "${expectedId}")`,
      ],
    }
  }

  return { ok: true, lesson: result.data }
}

/**
 * Rules across lessons, in course order (a1 → b2, unit by unit):
 * - a word is introduced (newWords) in exactly one lesson;
 * - reviewWords point to words introduced in an earlier lesson.
 */
export function checkWordReferences(lessons: Lesson[]): string[] {
  const errors: string[] = []
  const introducedIn = new Map<string, string>()
  const inCourseOrder = [...lessons].sort((a, b) => a.id.localeCompare(b.id))

  for (const lesson of inCourseOrder) {
    for (const wordId of lesson.reviewWords) {
      if (!introducedIn.has(wordId)) {
        errors.push(
          `${lesson.id}: review word "${wordId}" is not introduced in an earlier lesson`,
        )
      }
    }
    for (const word of lesson.newWords) {
      const firstLesson = introducedIn.get(word.id)
      if (firstLesson === undefined) {
        introducedIn.set(word.id, lesson.id)
      } else {
        errors.push(
          `${lesson.id}: word "${word.id}" is already introduced in ${firstLesson}`,
        )
      }
    }
  }
  return errors
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

async function main(): Promise<number> {
  const files = await findLessonFiles(CONTENT_DIR)
  if (files.length === 0) {
    console.error(`No lesson files found in ${CONTENT_DIR}`)
    return 1
  }

  const lessons: Lesson[] = []
  let invalidFiles = 0
  for (const file of files) {
    const name = relative(CONTENT_DIR, file)
    const result = await validateFile(file)
    if (result.ok) {
      lessons.push(result.lesson)
      console.log(`✓ ${name}`)
    } else {
      invalidFiles++
      console.error(`✗ ${name}`)
      for (const error of result.errors) {
        console.error(`    ${error}`)
      }
    }
  }

  const crossErrors = checkWordReferences(lessons)
  for (const error of crossErrors) {
    console.error(`✗ ${error}`)
  }

  const ok = invalidFiles === 0 && crossErrors.length === 0
  console.log(
    ok
      ? `\nAll ${files.length} lesson(s) are valid.`
      : `\n${invalidFiles} invalid file(s), ${crossErrors.length} cross-lesson error(s).`,
  )
  return ok ? 0 : 1
}

// Runs only when this file is started directly (node dist/content/validate-content.js),
// not when a test imports its functions.
if (import.meta.main) {
  process.exitCode = await main()
}
