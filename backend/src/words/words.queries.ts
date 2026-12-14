import type { WordTopic } from '@englishpath/domain'
import type { ClientBase } from 'pg'
import type { DraftWord } from './cefr-j.js'

// Existing words stay untouched: they may already be translated and published.
const INSERT_DRAFTS = `
  INSERT INTO words (id, word, part_of_speech, level)
  SELECT id, word, "partOfSpeech", level
  FROM jsonb_to_recordset($1) AS draft (
    id text, word text, "partOfSpeech" text, level text
  )
  ON CONFLICT DO NOTHING
`

const SAVE_TOPIC = `
  INSERT INTO topics (id, name, section) VALUES ($1, $2, $3)
  ON CONFLICT (id) DO UPDATE SET
    name = excluded.name,
    section = excluded.section
`

const PUBLISH_WORDS = `
  INSERT INTO words (
    id, word, part_of_speech, level, translation, ipa, example_en, example_uk, is_published
  )
  SELECT
    id, word, "partOfSpeech", level, translation, ipa, example->>'en', example->>'uk', true
  FROM jsonb_to_recordset($1) AS ready (
    id text, word text, "partOfSpeech" text, level text,
    translation text, ipa text, example jsonb
  )
  ON CONFLICT (id) DO UPDATE SET
    word = excluded.word,
    part_of_speech = excluded.part_of_speech,
    level = excluded.level,
    translation = excluded.translation,
    ipa = excluded.ipa,
    example_en = excluded.example_en,
    example_uk = excluded.example_uk,
    is_published = true
`

const CLEAR_TOPIC = 'DELETE FROM word_topics WHERE topic_id = $1'

const FILL_TOPIC = `
  INSERT INTO word_topics (topic_id, word_id)
  SELECT $1, unnest($2::text[])
`

export async function insertDrafts(
  db: ClientBase,
  words: DraftWord[],
): Promise<number> {
  const { rowCount } = await db.query(INSERT_DRAFTS, [JSON.stringify(words)])
  return rowCount ?? 0
}

export async function publishTopic(
  db: ClientBase,
  { id, name, section, words }: WordTopic,
): Promise<void> {
  await db.query(SAVE_TOPIC, [id, name, section])
  await db.query(PUBLISH_WORDS, [JSON.stringify(words)])
  await db.query(CLEAR_TOPIC, [id])
  await db.query(FILL_TOPIC, [id, words.map((word) => word.id)])
}
