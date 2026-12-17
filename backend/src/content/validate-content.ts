import { relative } from 'node:path'
import type { Lesson } from '@englishpath/domain'
import {
  CONTENT_DIR,
  checkWordReferences,
  findLessonFiles,
  validateFile,
} from './lesson-files.js'
import { checkTopicWords, readTopics } from '../words/topic-files.js'
import { checkWordPractice } from './word-practice.js'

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

  const { topics, errors: topicErrors } = await readTopics()
  const lessonWordIds = lessons.flatMap(({ newWords }) =>
    newWords.map(({ id }) => id),
  )
  const crossErrors = [
    ...checkWordReferences(lessons),
    ...lessons.flatMap(checkWordPractice),
    ...topicErrors,
    ...checkTopicWords(topics, lessonWordIds),
  ]
  for (const error of crossErrors) {
    console.error(`✗ ${error}`)
  }

  const ok = invalidFiles === 0 && crossErrors.length === 0
  console.log(
    ok
      ? `\nAll ${files.length} lesson(s) and ${topics.length} word topic(s) are valid.`
      : `\n${invalidFiles} invalid file(s), ${crossErrors.length} other error(s).`,
  )
  return ok ? 0 : 1
}

process.exitCode = await main()
