import type { WordTopic } from '@englishpath/domain'
import type { Client } from 'pg'
import type { DraftWord } from '../src/words/cefr-j.js'
import { insertDrafts, publishTopics } from '../src/words/words.queries.js'
import { openFreshDatabase } from './database/test-database.js'
import { word } from './database/words.fixture.js'

const garlicDraft: DraftWord = {
  id: 'garlic-noun',
  word: 'garlic',
  partOfSpeech: 'noun',
  level: 'B1',
}

const food: WordTopic = {
  id: 'food',
  position: 3,
  names: { A2: 'Готуємо і замовляємо' },
  words: [word('garlic', 'A2', 'часник')],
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

  const savedTopics = async () => {
    const { rows } = await db.query(`
      SELECT id, position,
        (SELECT json_object_agg(level, name) FROM topic_levels
          WHERE topic_id = topics.id) AS names,
        (SELECT json_agg(word_id ORDER BY word_id) FROM word_topics
          WHERE topic_id = topics.id) AS words
      FROM topics ORDER BY id
    `)
    return rows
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

    await publishTopics(db, [food])

    expect(await findWord('garlic-noun')).toEqual({
      level: 'A2',
      translation: 'часник',
      is_published: true,
    })
  })

  it('does not turn a published word back into a draft', async () => {
    await publishTopics(db, [food])

    await insertDrafts(db, [garlicDraft])

    expect(await findWord('garlic-noun')).toMatchObject({
      level: 'A2',
      is_published: true,
    })
  })

  it('saves what to watch out for in a word', async () => {
    await publishTopics(db, [
      { ...food, words: [{ ...word('garlic', 'A2'), note: 'Незлічуване.' }] },
    ])

    const { rows } = await db.query(
      "SELECT note FROM words WHERE id = 'garlic-noun'",
    )
    expect(rows).toEqual([{ note: 'Незлічуване.' }])
  })

  it('turns a word that left every topic back into a draft', async () => {
    await publishTopics(db, [
      {
        ...food,
        names: { A1: 'Продукти', A2: 'Смаки' },
        words: [word('garlic', 'A2'), word('salt', 'A1')],
      },
    ])

    await publishTopics(db, [
      { ...food, names: { A1: 'Продукти' }, words: [word('salt', 'A1')] },
    ])

    expect(await findWord('garlic-noun')).toMatchObject({ is_published: false })
    expect(await findWord('salt-noun')).toMatchObject({ is_published: true })
  })

  it('keeps the topic the same as its file', async () => {
    const [garlic, salt] = [word('garlic', 'A2'), word('salt', 'A1')]
    await publishTopics(db, [
      {
        id: 'food',
        position: 1,
        names: { A1: 'Продукти', A2: 'Смаки' },
        words: [garlic, salt],
      },
    ])

    await publishTopics(db, [
      { ...food, names: { A1: 'Їжа і напої' }, words: [salt] },
    ])

    expect(await savedTopics()).toEqual([
      {
        id: 'food',
        position: 3,
        names: { A1: 'Їжа і напої' },
        words: ['salt-noun'],
      },
    ])
  })

  it('removes the topics that have no file any more', async () => {
    const taste: WordTopic = {
      id: 'taste',
      position: 1,
      names: { A1: 'Смаки' },
      words: [word('salt', 'A1')],
    }
    await publishTopics(db, [food, taste])

    await publishTopics(db, [
      {
        ...food,
        names: { A1: 'Продукти', A2: 'Готуємо і замовляємо' },
        words: [...food.words, ...taste.words],
      },
    ])

    expect(await savedTopics()).toEqual([
      {
        id: 'food',
        position: 3,
        names: { A1: 'Продукти', A2: 'Готуємо і замовляємо' },
        words: ['garlic-noun', 'salt-noun'],
      },
    ])
    expect(await findWord('salt-noun')).toMatchObject({ is_published: true })
  })

  it('moves a name to a topic saved before its old owner', async () => {
    await publishTopics(db, [food])

    await publishTopics(db, [
      { ...food, id: 'meals' },
      {
        ...food,
        names: { A2: 'Що купити до столу' },
        words: [word('flour', 'A2')],
      },
    ])

    expect(await savedTopics()).toMatchObject([
      { id: 'food', names: { A2: 'Що купити до столу' } },
      { id: 'meals', names: { A2: 'Готуємо і замовляємо' } },
    ])
  })

  it('changes nothing when repeated', async () => {
    await publishTopics(db, [food])
    const before = await savedTopics()

    await publishTopics(db, [food])

    expect(await savedTopics()).toEqual(before)
  })
})
