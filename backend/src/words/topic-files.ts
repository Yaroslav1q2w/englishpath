import { glob } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { TopicWord, type Word, WordTopic } from '@englishpath/domain'
import { readJsonFile } from '../content/json-file.js'
import { CONTENT_DIR } from '../content/lesson-files.js'
import { TOPIC_ORDER_FILE } from './topic-order.js'
import { EXCLUDED_WORDS_FILE } from './word-coverage.js'

const TOPICS_DIR = join(CONTENT_DIR, 'words')

const NOT_TOPICS = new Set(
  [EXCLUDED_WORDS_FILE, TOPIC_ORDER_FILE].map((file) => basename(file)),
)

export async function readTopics(
  dir = TOPICS_DIR,
): Promise<{ topics: WordTopic[]; errors: string[] }> {
  const files: string[] = []
  for await (const file of glob('*.json', { cwd: dir })) {
    if (!NOT_TOPICS.has(file)) files.push(file)
  }

  const topics: WordTopic[] = []
  const errors: string[] = []
  for (const file of files.sort()) {
    const result = await readJsonFile(join(dir, file), WordTopic)
    const expectedId = basename(file, '.json')
    if (!result.ok) {
      errors.push(...result.errors.map((error) => `${file}: ${error}`))
    } else if (result.data.id !== expectedId) {
      errors.push(
        `${file}: id "${result.data.id}" does not match the file name (expected "${expectedId}")`,
      )
    } else {
      topics.push(result.data)
    }
  }
  return { topics, errors }
}

export function checkTopicWords(
  topics: WordTopic[],
  lessonWordIds: string[],
): string[] {
  const inLessons = new Set(lessonWordIds)
  const topicOf = new Map<string, string>()
  const errors: string[] = []
  for (const { id: topicId, words, lessonWords = {} } of topics) {
    const described = words.map(({ id }) => id)
    const taken = Object.keys(lessonWords)
    const report = (error: string) =>
      errors.push(`topic "${topicId}": ${error}`)

    for (const id of described.filter((wordId) => inLessons.has(wordId))) {
      report(`word "${id}" is already described in a lesson`)
    }
    for (const id of taken.filter((wordId) => !inLessons.has(wordId))) {
      report(`no lesson has the word "${id}"`)
    }
    for (const id of [...described, ...taken]) {
      const otherTopic = topicOf.get(id)
      if (otherTopic === undefined) topicOf.set(id, topicId)
      else report(`word "${id}" is already in topic "${otherTopic}"`)
    }
  }
  return errors
}

export function addLessonWords(
  topic: WordTopic,
  lessonWords: Word[],
): WordTopic {
  const levels = topic.lessonWords ?? {}
  const taken = lessonWords
    .filter(({ id }) => id in levels)
    .map((word) => TopicWord.strip().parse({ ...word, level: levels[word.id] }))
  return { ...topic, words: [...topic.words, ...taken] }
}
