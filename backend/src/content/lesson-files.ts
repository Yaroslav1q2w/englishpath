import { glob } from 'node:fs/promises'
import { join } from 'node:path'
import { Lesson, lessonId } from '@englishpath/domain'
import { readJsonFile } from './json-file.js'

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
  const file = await readJsonFile(path, Lesson)
  if (!file.ok) {
    return file
  }

  const expectedId = lessonIdFromPath(path)
  if (expectedId === null) {
    return {
      ok: false,
      errors: ['file must be at <level>/unit-XX/lesson-XX.json'],
    }
  }
  if (file.data.id !== expectedId) {
    return {
      ok: false,
      errors: [
        `id "${file.data.id}" does not match the file path (expected "${expectedId}")`,
      ],
    }
  }

  return { ok: true, lesson: file.data }
}

export async function loadLessons(contentDir: string): Promise<Lesson[]> {
  const lessons: Lesson[] = []
  for (const file of await findLessonFiles(contentDir)) {
    const result = await validateFile(file)
    if (!result.ok) {
      throw new Error(`Invalid lesson ${file}:\n${result.errors.join('\n')}`)
    }
    lessons.push(result.lesson)
  }
  const errors = checkWordReferences(lessons)
  if (errors.length > 0) {
    throw new Error(`Invalid lessons:\n${errors.join('\n')}`)
  }
  return lessons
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
