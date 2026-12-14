import { readFile } from 'node:fs/promises'
import { withTransaction } from '../database/with-transaction.js'
import { CEFR_J_FILE, parseCefrJ } from './cefr-j.js'
import { readTopics } from './topic-files.js'
import { insertDrafts, publishTopic } from './words.queries.js'

async function main(): Promise<void> {
  const drafts = parseCefrJ(await readFile(CEFR_J_FILE, 'utf-8'))
  const { topics, errors } = await readTopics()
  if (errors.length > 0) {
    throw new Error(`Invalid topics:\n${errors.join('\n')}`)
  }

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
