import { Level, type WordTopic } from '@englishpath/domain'
import type { Client } from 'pg'
import type { DraftWord } from '../src/words/cefr-j.js'
import type { TopicOrder } from '../src/words/topic-order.js'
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

  // On every level the topics go in the order of the array.
  const publish = (topics: WordTopic[]) => {
    const order: TopicOrder = Object.fromEntries(
      Level.options.map((level) => [
        level,
        topics.filter(({ names }) => level in names).map(({ id }) => id),
      ]),
    )
    return publishTopics(db, topics, order)
  }

  const findWord = async (id: string) => {
    const { rows } = await db.query(
      'SELECT level, translation, is_published FROM words WHERE id = $1',
      [id],
    )
    return rows[0]
  }

  const savedTopics = async () => {
    const { rows } = await db.query(`
      SELECT id,
        (SELECT json_object_agg(level, name) FROM topic_levels
          WHERE topic_id = topics.id) AS names,
        (SELECT json_object_agg(level, position) FROM topic_levels
          WHERE topic_id = topics.id) AS places,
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

    await publish([food])

    expect(await findWord('garlic-noun')).toEqual({
      level: 'A2',
      translation: 'часник',
      is_published: true,
    })
  })

  it('does not turn a published word back into a draft', async () => {
    await publish([food])

    await insertDrafts(db, [garlicDraft])

    expect(await findWord('garlic-noun')).toMatchObject({
      level: 'A2',
      is_published: true,
    })
  })

  it('saves what to watch out for in a word', async () => {
    await publish([
      { ...food, words: [{ ...word('garlic', 'A2'), note: 'Незлічуване.' }] },
    ])

    const { rows } = await db.query(
      "SELECT note FROM words WHERE id = 'garlic-noun'",
    )
    expect(rows).toEqual([{ note: 'Незлічуване.' }])
  })

  it('turns a word that left every topic back into a draft', async () => {
    await publish([
      {
        ...food,
        names: { A1: 'Продукти', A2: 'Смаки' },
        words: [word('garlic', 'A2'), word('salt', 'A1')],
      },
    ])

    await publish([
      { ...food, names: { A1: 'Продукти' }, words: [word('salt', 'A1')] },
    ])

    expect(await findWord('garlic-noun')).toMatchObject({ is_published: false })
    expect(await findWord('salt-noun')).toMatchObject({ is_published: true })
  })

  it('keeps the topic the same as its file', async () => {
    const [garlic, salt] = [word('garlic', 'A2'), word('salt', 'A1')]
    await publish([
      {
        id: 'food',
        names: { A1: 'Продукти', A2: 'Смаки' },
        words: [garlic, salt],
      },
    ])

    await publish([{ ...food, names: { A1: 'Їжа і напої' }, words: [salt] }])

    expect(await savedTopics()).toEqual([
      {
        id: 'food',
        names: { A1: 'Їжа і напої' },
        places: { A1: 1 },
        words: ['salt-noun'],
      },
    ])
  })

  it('removes the topics that have no file any more', async () => {
    const taste: WordTopic = {
      id: 'taste',
      names: { A1: 'Смаки' },
      words: [word('salt', 'A1')],
    }
    await publish([food, taste])

    await publish([
      {
        ...food,
        names: { A1: 'Продукти', A2: 'Готуємо і замовляємо' },
        words: [...food.words, ...taste.words],
      },
    ])

    expect(await savedTopics()).toEqual([
      {
        id: 'food',
        names: { A1: 'Продукти', A2: 'Готуємо і замовляємо' },
        places: { A1: 1, A2: 1 },
        words: ['garlic-noun', 'salt-noun'],
      },
    ])
    expect(await findWord('salt-noun')).toMatchObject({ is_published: true })
  })

  it('saves the place of a topic on each level', async () => {
    const drinks: WordTopic = {
      id: 'drinks',
      names: { A1: 'Напої', A2: 'У кав’ярні' },
      words: [word('tea', 'A1'), word('latte', 'A2')],
    }

    await publishTopics(db, [food, drinks], {
      A1: ['drinks'],
      A2: ['food', 'drinks'],
    })

    expect(await savedTopics()).toMatchObject([
      { id: 'drinks', places: { A1: 1, A2: 2 } },
      { id: 'food', places: { A2: 1 } },
    ])
  })

  it('moves a place to a topic saved before its old owner', async () => {
    const drinks: WordTopic = {
      id: 'drinks',
      names: { A2: 'У кав’ярні' },
      words: [word('latte', 'A2')],
    }
    await publishTopics(db, [drinks, food], { A2: ['food', 'drinks'] })

    await publishTopics(db, [drinks, food], { A2: ['drinks', 'food'] })

    expect(await savedTopics()).toMatchObject([
      { id: 'drinks', places: { A2: 1 } },
      { id: 'food', places: { A2: 2 } },
    ])
  })

  it('moves a name to a topic saved before its old owner', async () => {
    await publish([food])

    await publish([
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
    await publish([food])
    const before = await savedTopics()

    await publish([food])

    expect(await savedTopics()).toEqual(before)
  })
})
