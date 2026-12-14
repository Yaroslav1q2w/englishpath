import { readFile } from 'node:fs/promises'
import { CONTENT_DIR, loadLessons } from '../content/lesson-files.js'
import { withTransaction } from '../database/with-transaction.js'
import { CEFR_J_FILE, parseCefrJ } from './cefr-j.js'
import { addLessonWords, checkTopicWords, readTopics } from './topic-files.js'
import { insertDrafts, publishTopic } from './words.queries.js'

async function main(): Promise<void> {
  const drafts = parseCefrJ(await readFile(CEFR_J_FILE, 'utf-8'))
  const lessons = await loadLessons(CONTENT_DIR)
  const lessonWords = lessons.flatMap(({ newWords }) => newWords)
  const { topics: files, errors: fileErrors } = await readTopics()
  const errors = [
    ...fileErrors,
    ...checkTopicWords(
      files,
      lessonWords.map(({ id }) => id),
    ),
  ]
  if (errors.length > 0) {
    throw new Error(`Invalid topics:\n${errors.join('\n')}`)
  }

  const topics = files.map((topic) => addLessonWords(topic, lessonWords))
  const added = await withTransaction(async (db) => {
    const count = await insertDrafts(db, drafts)
    for (const topic of topics) {
      await publishTopic(db, topic)
    }
    return count
  })

  console.log(`CEFR-J: ${added} new drafts out of ${drafts.length} words.`)
  for (const { id, words } of topics) {
    console.log(`Topic "${id}": ${words.length} words published.`)
  }
}

await main()
