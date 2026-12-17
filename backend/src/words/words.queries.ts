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

const CLEAR_NAMES = 'DELETE FROM topic_levels'

const CLEAR_WORDS = 'DELETE FROM word_topics'

const UNPUBLISH_WORDS =
  'UPDATE words SET is_published = false WHERE is_published'

const DELETE_OLD_TOPICS = 'DELETE FROM topics WHERE id <> ALL($1::text[])'

const SAVE_TOPIC = `
  INSERT INTO topics (id, position) VALUES ($1, $2)
  ON CONFLICT (id) DO UPDATE SET position = excluded.position
`

const SAVE_NAMES = `
  INSERT INTO topic_levels (topic_id, level, name)
  SELECT $1, key, value FROM jsonb_each_text($2)
`

const PUBLISH_WORDS = `
  INSERT INTO words (
    id, word, part_of_speech, level, translation, ipa, example_en, example_uk, note,
    is_published
  )
  SELECT
    id, word, "partOfSpeech", level, translation, ipa, example->>'en', example->>'uk', note,
    true
  FROM jsonb_to_recordset($1) AS ready (
    id text, word text, "partOfSpeech" text, level text,
    translation text, ipa text, example jsonb, note text
  )
  ON CONFLICT (id) DO UPDATE SET
    word = excluded.word,
    part_of_speech = excluded.part_of_speech,
    level = excluded.level,
    translation = excluded.translation,
    ipa = excluded.ipa,
    example_en = excluded.example_en,
    example_uk = excluded.example_uk,
    note = excluded.note,
    is_published = true
`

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

export async function publishTopics(
  db: ClientBase,
  topics: WordTopic[],
): Promise<void> {
  // Names and words move between topics, so the old ones go before any new one.
  // A word that no topic keeps any more becomes a draft again.
  await db.query(CLEAR_NAMES)
  await db.query(CLEAR_WORDS)
  await db.query(UNPUBLISH_WORDS)
  await db.query(DELETE_OLD_TOPICS, [topics.map(({ id }) => id)])
  for (const topic of topics) {
    await publishTopic(db, topic)
  }
}

async function publishTopic(
  db: ClientBase,
  { id, position, names, words }: WordTopic,
): Promise<void> {
  await db.query(SAVE_TOPIC, [id, position])
  await db.query(SAVE_NAMES, [id, JSON.stringify(names)])
  await db.query(PUBLISH_WORDS, [JSON.stringify(words)])
  await db.query(FILL_TOPIC, [id, words.map((word) => word.id)])
}
