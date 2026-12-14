import { Injectable } from '@nestjs/common'
import type { PublicTopic, TopicSummary } from '@englishpath/domain'
import { Pool } from 'pg'

// Hash order: the examples look random but stay the same between requests.
const FIND_SUMMARIES = `
  WITH spellings AS (
    SELECT word_topics.topic_id, words.level, words.word, count(*) AS word_count
    FROM word_topics
    JOIN words ON words.id = word_topics.word_id
    WHERE words.is_published
    GROUP BY word_topics.topic_id, words.level, words.word
  ),
  topic_levels AS (
    SELECT
      topic_id,
      level,
      sum(word_count) AS word_count,
      (array_agg(word ORDER BY md5(word)))[:$1] AS examples
    FROM spellings
    GROUP BY topic_id, level
  )
  SELECT
    topics.id,
    topics.name,
    topics.section,
    json_agg(
      json_build_object(
        'level', level,
        'wordCount', word_count,
        'examples', examples
      )
      ORDER BY level
    ) AS levels
  FROM topic_levels
  JOIN topics ON topics.id = topic_levels.topic_id
  GROUP BY topics.id
  ORDER BY topics.name COLLATE "uk-x-icu"
`

const FIND_TOPIC = `
  SELECT
    topics.id,
    topics.name,
    json_agg(
      json_build_object(
        'id', words.id,
        'word', words.word,
        'partOfSpeech', words.part_of_speech,
        'level', words.level,
        'translation', words.translation,
        'ipa', words.ipa,
        'example', json_build_object('en', words.example_en, 'uk', words.example_uk)
      )
      ORDER BY words.level, words.word COLLATE "en-x-icu", words.id
    ) AS words
  FROM topics
  JOIN word_topics ON word_topics.topic_id = topics.id
  JOIN words ON words.id = word_topics.word_id
  WHERE topics.id = $1 AND words.is_published
  GROUP BY topics.id
`

const EXAMPLE_COUNT = 8

@Injectable()
export class TopicsRepository {
  constructor(private readonly pool: Pool) {}

  async findSummaries(): Promise<TopicSummary[]> {
    const { rows } = await this.pool.query<TopicSummary>(FIND_SUMMARIES, [
      EXAMPLE_COUNT,
    ])
    return rows
  }

  async findById(topicId: string): Promise<PublicTopic | null> {
    const { rows } = await this.pool.query<PublicTopic>(FIND_TOPIC, [topicId])
    return rows[0] ?? null
  }
}
