import { glob, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Lesson, lessonId } from '@englishpath/domain'

// src/content/ (or dist/content/ after build): three levels up is the repository root
export const CONTENT_DIR = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'content',
)

export type FileResult =
  { ok: true; lesson: Lesson } | { ok: false; errors: string[] }

export async function findLessonFiles(contentDir: string): Promise<string[]> {
  const files: string[] = []
  for await (const file of glob('**/lesson-*.json', { cwd: contentDir })) {
    files.push(file)
  }
  return files.sort().map((file) => join(contentDir, file))
}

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
