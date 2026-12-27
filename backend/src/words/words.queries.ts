import { Level, type WordTopic } from '@englishpath/domain'
import type { ClientBase } from 'pg'
import type { DraftWord } from './cefr-j.js'
import { type TopicOrder, positionOf } from './topic-order.js'

// Existing words stay untouched: they may already be translated and published.
const INSERT_DRAFTS = `
  INSERT INTO words (id, word, part_of_speech, level)
  SELECT id, word, "partOfSpeech", level
  FROM jsonb_to_recordset($1) AS draft (
    id text, word text, "partOfSpeech" text, level text
  )
  ON CONFLICT DO NOTHING
`

const CLEAR_LEVELS = 'DELETE FROM topic_levels'

const CLEAR_WORDS = 'DELETE FROM word_topics'

const UNPUBLISH_WORDS =
  'UPDATE words SET is_published = false WHERE is_published'

const DELETE_OLD_TOPICS = 'DELETE FROM topics WHERE id <> ALL($1::text[])'

const SAVE_TOPIC = 'INSERT INTO topics (id) VALUES ($1) ON CONFLICT DO NOTHING'

const SAVE_LEVELS = `
  INSERT INTO topic_levels (topic_id, level, name, position)
  SELECT $1, level, name, position
  FROM jsonb_to_recordset($2) AS entry (level text, name text, position smallint)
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
  order: TopicOrder,
): Promise<void> {
  // Names, places and words move between topics, so the old ones go before any new one.
  // A word that no topic keeps any more becomes a draft again.
  await db.query(CLEAR_LEVELS)
  await db.query(CLEAR_WORDS)
  await db.query(UNPUBLISH_WORDS)
  await db.query(DELETE_OLD_TOPICS, [topics.map(({ id }) => id)])
  for (const topic of topics) {
    await publishTopic(db, topic, order)
  }
}

async function publishTopic(
  db: ClientBase,
  { id, names, words }: WordTopic,
  order: TopicOrder,
): Promise<void> {
  const levels = Level.options
    .filter((level) => names[level] !== undefined)
    .map((level) => ({
      level,
      name: names[level],
      position: positionOf(order, level, id),
    }))
  await db.query(SAVE_TOPIC, [id])
  await db.query(SAVE_LEVELS, [id, JSON.stringify(levels)])
  await db.query(PUBLISH_WORDS, [JSON.stringify(words)])
  await db.query(FILL_TOPIC, [id, words.map((word) => word.id)])
}
