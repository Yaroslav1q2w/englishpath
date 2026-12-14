import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { CEFR_J_FILE, parseCefrJ } from './cefr-j.js'

// Existing words stay untouched: they may already be translated and reviewed.
const INSERT_DRAFTS = `
  INSERT INTO words (id, word, part_of_speech, level)
  SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[])
  ON CONFLICT DO NOTHING
`

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set, see backend/.env.example')
  }

  const words = parseCefrJ(await readFile(CEFR_J_FILE, 'utf-8'))
  const client = new Client({ connectionString })
  await client.connect()
  try {
    const { rowCount } = await client.query(INSERT_DRAFTS, [
      words.map(({ id }) => id),
      words.map(({ word }) => word),
      words.map(({ partOfSpeech }) => partOfSpeech),
      words.map(({ level }) => level),
    ])
    console.log(`${words.length} words in CEFR-J, ${rowCount} added as drafts.`)
  } finally {
    await client.end()
  }
}

await main()
