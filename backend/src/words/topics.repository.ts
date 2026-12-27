import { Injectable } from '@nestjs/common'
import type { PublicTopic, TopicSummary } from '@englishpath/domain'
import { Pool } from 'pg'

const FIND_SUMMARIES = `
  WITH level_words AS (
    SELECT
      topic_levels.topic_id,
      topic_levels.level,
      topic_levels.name,
      topic_levels.position,
      array_agg(words.id ORDER BY words.id) AS word_ids
    FROM topic_levels
    JOIN word_topics ON word_topics.topic_id = topic_levels.topic_id
    JOIN words ON words.id = word_topics.word_id
      AND words.level = topic_levels.level
    WHERE words.is_published
    GROUP BY topic_levels.topic_id, topic_levels.level
  )
  SELECT
    topics.id,
    json_agg(
      json_build_object(
        'level', level, 'name', name, 'position', position, 'wordIds', word_ids
      )
      ORDER BY level
    ) AS levels
  FROM topics
  JOIN level_words ON level_words.topic_id = topics.id
  GROUP BY topics.id
  ORDER BY topics.id
`

const FIND_TOPIC = `
  WITH level_words AS (
    SELECT
      topic_levels.topic_id,
      topic_levels.level,
      topic_levels.name,
      json_agg(
        json_strip_nulls(json_build_object(
          'id', words.id,
          'word', words.word,
          'partOfSpeech', words.part_of_speech,
          'level', words.level,
          'translation', words.translation,
          'ipa', words.ipa,
          'example', json_build_object('en', words.example_en, 'uk', words.example_uk),
          'note', words.note
        ))
        ORDER BY words.word COLLATE "en-x-icu", words.id
      ) AS words
    FROM topic_levels
    JOIN word_topics ON word_topics.topic_id = topic_levels.topic_id
    JOIN words ON words.id = word_topics.word_id
      AND words.level = topic_levels.level
    WHERE topic_levels.topic_id = $1 AND words.is_published
    GROUP BY topic_levels.topic_id, topic_levels.level
  )
  SELECT
    topic_id AS id,
    json_agg(
      json_build_object('level', level, 'name', name, 'words', words)
      ORDER BY level
    ) AS levels
  FROM level_words
  GROUP BY topic_id
`

@Injectable()
export class TopicsRepository {
  constructor(private readonly pool: Pool) {}

  async findSummaries(): Promise<TopicSummary[]> {
    const { rows } = await this.pool.query<TopicSummary>(FIND_SUMMARIES)
    return rows
  }

  async findById(topicId: string): Promise<PublicTopic | null> {
    const { rows } = await this.pool.query<PublicTopic>(FIND_TOPIC, [topicId])
    return rows[0] ?? null
  }
}
