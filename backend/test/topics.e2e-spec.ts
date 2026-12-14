import type { INestApplication } from '@nestjs/common'
import { PublicTopic, TopicSummary } from '@englishpath/domain'
import { Test } from '@nestjs/testing'
import type { Client } from 'pg'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { AppModule } from '../src/app.module.js'
import { configureApp } from '../src/configure-app.js'
import { insertDrafts, publishTopic } from '../src/words/words.queries.js'
import { openFreshDatabase } from './database/test-database.js'
import { word } from './database/words.fixture.js'

describe('Topics API (e2e)', () => {
  let app: INestApplication<App>
  let db: Client

  beforeAll(async () => {
    db = await openFreshDatabase()
    await publishTopic(db, {
      id: 'food',
      name: 'Їжа',
      section: 'topics',
      words: [
        word('pear', 'A2'),
        word('tea', 'A1'),
        word('pâté', 'A2'),
        word('garlic', 'A2'),
      ],
    })
    await publishTopic(db, {
      id: 'place',
      name: 'Де і куди',
      section: 'basics',
      words: [
        word('outside', 'A1'),
        { ...word('outside', 'A1'), id: 'outside-adv', partOfSpeech: 'adv' },
      ],
    })
    await insertDrafts(db, [
      { id: 'onion-noun', word: 'onion', partOfSpeech: 'noun', level: 'A2' },
    ])
    await db.query(
      "INSERT INTO word_topics (word_id, topic_id) VALUES ('onion-noun', 'food')",
    )

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()
    app = moduleRef.createNestApplication()
    configureApp(app)
    await app.init()
  })

  afterAll(async () => {
    await app.close()
    await db.end()
  })

  const get = (path: string) => request(app.getHttpServer()).get(path)

  describe('GET /api/topics', () => {
    it('lists the topics in Ukrainian alphabetical order', async () => {
      const response = await get('/api/topics').expect(200)

      const topics = TopicSummary.array().parse(response.body)
      expect(topics.map(({ name }) => name)).toEqual(['Де і куди', 'Їжа'])
    })

    it('tells the section of every topic', async () => {
      const { body } = await get('/api/topics').expect(200)

      expect(body).toMatchObject([
        { id: 'place', section: 'basics' },
        { id: 'food', section: 'topics' },
      ])
    })

    it('counts only published words on every level', async () => {
      const { body } = await get('/api/topics').expect(200)

      expect(body[1].levels).toMatchObject([
        { level: 'A1', wordCount: 1 },
        { level: 'A2', wordCount: 3 },
      ])
    })

    it('gives a few words of every level as examples', async () => {
      const response = await get('/api/topics').expect(200)

      const [, food] = TopicSummary.array().parse(response.body)
      expect(food.levels.map(({ examples }) => examples.toSorted())).toEqual([
        ['tea'],
        ['garlic', 'pear', 'pâté'],
      ])
    })

    it('shows a word once in the examples, even if it is two parts of speech', async () => {
      const response = await get('/api/topics').expect(200)

      const [place] = TopicSummary.array().parse(response.body)
      expect(place.levels).toEqual([
        { level: 'A1', wordCount: 2, examples: ['outside'] },
      ])
    })
  })

  describe('GET /api/topics/:topicId', () => {
    it('returns published words from easy to hard, then by alphabet', async () => {
      const response = await get('/api/topics/food').expect(200)

      const topic = PublicTopic.parse(response.body)
      expect(topic.name).toBe('Їжа')
      expect(topic.words.map((item) => item.word)).toEqual([
        'tea',
        'garlic',
        'pâté',
        'pear',
      ])
      expect(topic.words[0]).toEqual(word('tea', 'A1'))
    })

    it('is 404 for an unknown topic', async () => {
      const { body } = await get('/api/topics/space').expect(404)

      expect(body.errorCode).toBe('TOPIC_NOT_FOUND')
    })
  })
})
