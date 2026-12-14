import type { Client } from 'pg'
import type { DraftWord } from '../src/words/cefr-j.js'
import { insertDrafts, publishTopic } from '../src/words/words.queries.js'
import { openFreshDatabase } from './database/test-database.js'
import { word } from './database/words.fixture.js'

const garlicDraft: DraftWord = {
  id: 'garlic-noun',
  word: 'garlic',
  partOfSpeech: 'noun',
  level: 'B1',
}

describe('Words import (e2e)', () => {
  let db: Client

  beforeEach(async () => {
    db = await openFreshDatabase()
  })

  afterEach(async () => {
    await db.end()
  })

  const findWord = async (id: string) => {
    const { rows } = await db.query(
      'SELECT level, translation, is_published FROM words WHERE id = $1',
      [id],
    )
    return rows[0]
  }

  const topicWords = async (topicId: string) => {
    const { rows } = await db.query<{ word_id: string }>(
      'SELECT word_id FROM word_topics WHERE topic_id = $1 ORDER BY word_id',
      [topicId],
    )
    return rows.map((row) => row.word_id)
  }

  it('adds new words as drafts and skips the known ones', async () => {
    expect(await insertDrafts(db, [garlicDraft])).toBe(1)
    expect(await insertDrafts(db, [garlicDraft])).toBe(0)

    expect(await findWord('garlic-noun')).toEqual({
      level: 'B1',
      translation: null,
      is_published: false,
    })
  })

  it('publishes a draft with the data of the topic', async () => {
    await insertDrafts(db, [garlicDraft])

    await publishTopic(db, {
      id: 'food',
      name: 'Їжа',
      section: 'topics',
      words: [word('garlic', 'A2', 'часник')],
    })

    expect(await findWord('garlic-noun')).toEqual({
      level: 'A2',
      translation: 'часник',
      is_published: true,
    })
  })

  it('does not turn a published word back into a draft', async () => {
    const words = [word('garlic', 'A2', 'часник')]
    await publishTopic(db, {
      id: 'food',
      name: 'Їжа',
      section: 'topics',
      words,
    })

    await insertDrafts(db, [garlicDraft])

    expect(await findWord('garlic-noun')).toMatchObject({
      level: 'A2',
      is_published: true,
    })
  })

  it('keeps the topic the same as its file', async () => {
    const [garlic, salt] = [word('garlic', 'A2'), word('salt', 'A2')]
    await publishTopic(db, {
      id: 'food',
      name: 'Продукти',
      section: 'basics',
      words: [garlic, salt],
    })

    await publishTopic(db, {
      id: 'food',
      name: 'Їжа',
      section: 'topics',
      words: [salt],
    })

    const { rows } = await db.query('SELECT id, name, section FROM topics')
    expect(rows).toEqual([{ id: 'food', name: 'Їжа', section: 'topics' }])
    expect(await topicWords('food')).toEqual(['salt-noun'])
  })
})
