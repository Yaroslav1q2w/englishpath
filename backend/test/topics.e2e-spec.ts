import type { INestApplication } from '@nestjs/common'
import { PublicTopic, TopicSummary } from '@englishpath/domain'
import { Test } from '@nestjs/testing'
import type { Client } from 'pg'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { AppModule } from '../src/app.module.js'
import { configureApp } from '../src/configure-app.js'
import { insertDrafts, publishTopics } from '../src/words/words.queries.js'
import { openFreshDatabase } from './database/test-database.js'
import { word } from './database/words.fixture.js'

describe('Topics API (e2e)', () => {
  let app: INestApplication<App>
  let db: Client

  beforeAll(async () => {
    db = await openFreshDatabase()
    await publishTopics(
      db,
      [
        {
          id: 'food',
          names: { A1: 'Їжа і напої', A2: 'Готуємо і замовляємо' },
          words: [
            word('pear', 'A2'),
            word('tea', 'A1'),
            word('pâté', 'A2'),
            { ...word('garlic', 'A2'), note: 'Незлічуване: some garlic.' },
          ],
        },
        {
          id: 'place',
          names: { A1: 'Де і куди' },
          words: [word('abroad', 'A1')],
        },
      ],
      { A1: ['place', 'food'], A2: ['food'] },
    )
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
    it('lists the topics with the name and place on every level', async () => {
      const response = await get('/api/topics').expect(200)

      expect(TopicSummary.array().parse(response.body)).toEqual([
        {
          id: 'food',
          levels: [
            {
              level: 'A1',
              name: 'Їжа і напої',
              position: 2,
              wordIds: ['tea-noun'],
            },
            {
              level: 'A2',
              name: 'Готуємо і замовляємо',
              position: 1,
              wordIds: ['garlic-noun', 'pate-noun', 'pear-noun'],
            },
          ],
        },
        {
          id: 'place',
          levels: [
            {
              level: 'A1',
              name: 'Де і куди',
              position: 1,
              wordIds: ['abroad-noun'],
            },
          ],
        },
      ])
    })

    it('does not mention drafts', async () => {
      const { text } = await get('/api/topics').expect(200)

      expect(text).not.toContain('onion')
    })
  })

  describe('GET /api/topics/:topicId', () => {
    it('groups published words by level and sorts them by alphabet', async () => {
      const response = await get('/api/topics/food').expect(200)

      const { levels } = PublicTopic.parse(response.body)
      expect(
        levels.map(({ level, name, words }) => [
          level,
          name,
          words.map((item) => item.word),
        ]),
      ).toEqual([
        ['A1', 'Їжа і напої', ['tea']],
        ['A2', 'Готуємо і замовляємо', ['garlic', 'pâté', 'pear']],
      ])
      expect(levels[0].words[0]).toEqual(word('tea', 'A1'))
    })

    it('adds what to watch out for in a word', async () => {
      const response = await get('/api/topics/food').expect(200)

      const { levels } = PublicTopic.parse(response.body)
      expect(levels[1].words[0]).toEqual({
        ...word('garlic', 'A2'),
        note: 'Незлічуване: some garlic.',
      })
    })

    it('is 404 for an unknown topic', async () => {
      const { body } = await get('/api/topics/space').expect(404)

      expect(body.errorCode).toBe('TOPIC_NOT_FOUND')
    })
  })
})
