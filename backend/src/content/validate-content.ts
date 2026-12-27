import { readFile } from 'node:fs/promises'
import { relative } from 'node:path'
import type { Lesson } from '@englishpath/domain'
import {
  CONTENT_DIR,
  checkWordReferences,
  findLessonFiles,
  validateFile,
} from './lesson-files.js'
import { CEFR_J_FILE, parseCefrJ } from '../words/cefr-j.js'
import { checkTopicWords, readTopics } from '../words/topic-files.js'
import {
  TOPIC_ORDER_FILE,
  TopicOrder,
  checkTopicOrder,
} from '../words/topic-order.js'
import {
  EXCLUDED_WORDS_FILE,
  ExcludedWords,
  checkWordCoverage,
} from '../words/word-coverage.js'
import { readJsonFile } from './json-file.js'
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
  const publishedIds = [
    ...topics.flatMap(({ words }) => words.map(({ id }) => id)),
    ...lessonWordIds,
  ]
  const drafts = parseCefrJ(await readFile(CEFR_J_FILE, 'utf-8'))
  const excluded = await readJsonFile(EXCLUDED_WORDS_FILE, ExcludedWords)
  const order = await readJsonFile(TOPIC_ORDER_FILE, TopicOrder)
  const crossErrors = [
    ...checkWordReferences(lessons),
    ...lessons.flatMap(checkWordPractice),
    ...topicErrors,
    ...checkTopicWords(topics, lessonWordIds),
    ...(excluded.ok
      ? checkWordCoverage(drafts, publishedIds, excluded.data)
      : excluded.errors.map(
          (error) => `${relative(CONTENT_DIR, EXCLUDED_WORDS_FILE)}: ${error}`,
        )),
    ...(order.ok
      ? checkTopicOrder(topics, order.data)
      : order.errors.map(
          (error) => `${relative(CONTENT_DIR, TOPIC_ORDER_FILE)}: ${error}`,
        )),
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
