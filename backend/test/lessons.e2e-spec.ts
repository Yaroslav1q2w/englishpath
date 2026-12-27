import type { INestApplication } from '@nestjs/common'
import {
  CheckAnswersResult,
  LessonSummary,
  PublicLesson,
} from '@englishpath/domain'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { AppModule } from '../src/app.module.js'
import { configureApp } from '../src/configure-app.js'

describe('Lessons API (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleRef.createNestApplication()
    configureApp(app)
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  const get = (path: string) => request(app.getHttpServer()).get(path)
  const answer = (lessonId: string, body: object) =>
    request(app.getHttpServer())
      .post(`/api/lessons/${lessonId}/answers`)
      .send(body)

  describe('GET /api/lessons', () => {
    it('lists the lessons in course order', async () => {
      const response = await get('/api/lessons').expect(200)

      const lessons = LessonSummary.array().parse(response.body)
      expect(lessons.map((lesson) => lesson.id).slice(0, 2)).toEqual([
        'a2-u01-l01',
        'a2-u01-l02',
      ])
      expect(lessons[0]).toMatchObject({
        minutes: 55,
        wordCount: 20,
        exerciseCount: 12,
      })
    })
  })

  describe('GET /api/lessons/:lessonId', () => {
    it('returns the lesson with ids for exercises and items', async () => {
      const response = await get('/api/lessons/a2-u01-l01').expect(200)

      const lesson = PublicLesson.parse(response.body)
      expect(lesson.title).toBe('Мій звичайний тиждень')
      expect(lesson.exercises.slice(0, 2)).toMatchObject([
        { id: 'review-1', section: 'review' },
        {
          id: 'words-1',
          section: 'words',
          items: expect.arrayContaining([
            expect.objectContaining({ id: '1', left: 'take' }),
          ]),
        },
      ])
    })

    it.each(['a2-u01-l01', 'a2-u01-l02'])(
      'does not send answers, samples and explanations of %s',
      async (lessonId) => {
        const { body } = await get(`/api/lessons/${lessonId}`).expect(200)

        expect(JSON.stringify(body.exercises)).not.toMatch(
          /"(answer|accepted|alternatives|explanation|group|sample)"/,
        )
      },
    )

    it('does not send lines to put in order in their right order', async () => {
      const { body } = await get('/api/lessons/a2-u01-l01').expect(200)

      const dialogue = PublicLesson.parse(body).exercises.find(
        ({ id }) => id === 'dialogue-1',
      )
      expect(dialogue).toMatchObject({ type: 'order' })
      expect(dialogue?.items[0]).not.toMatchObject({
        lines: [
          'Do you cook in the evening?',
          "Hardly ever. I'm not a good cook.",
          'So who cooks in your family?',
          'My wife. And I do the shopping.',
        ],
      })
    })

    it('sends full data of the words from earlier lessons', async () => {
      const { body } = await get('/api/lessons/a2-u01-l02').expect(200)

      expect(body.reviewWords[0]).toMatchObject({
        id: 'usually-adv',
        translation: 'зазвичай',
      })
    })

    it('is 404 for an unknown lesson', async () => {
      const { body } = await get('/api/lessons/a2-u09-l01').expect(404)

      expect(body.errorCode).toBe('LESSON_NOT_FOUND')
    })
  })

  describe('POST /api/lessons/:lessonId/answers', () => {
    const negation = {
      setId: 'grammar-4',
      itemId: '1',
      answer: { type: 'write_sentence', text: 'She does not  cook dinner' },
    }
    const wrongForm = {
      setId: 'grammar-2',
      itemId: '1',
      answer: { type: 'choose', optionId: 'a' },
    }

    it('checks every answer and explains it', async () => {
      const response = await answer('a2-u01-l01', {
        answers: [negation, wrongForm],
      }).expect(200)

      expect(CheckAnswersResult.parse(response.body).results).toEqual([
        {
          setId: 'grammar-4',
          itemId: '1',
          correct: true,
          correctAnswer: {
            type: 'write_sentence',
            text: "She doesn't cook dinner.",
          },
          explanation: "she → doesn't + дієслово без -s.",
        },
        {
          setId: 'grammar-2',
          itemId: '1',
          correct: false,
          correctAnswer: { type: 'choose', optionId: 'b' },
          explanation:
            'At about six — це час, тому What time. Далі does + she + get, без -s.',
        },
      ])
    })

    it('is 404 for an unknown lesson', async () => {
      const { body } = await answer('a2-u09-l01', {
        answers: [negation],
      }).expect(404)

      expect(body.errorCode).toBe('LESSON_NOT_FOUND')
    })

    it.each([
      ['exercise', { ...negation, setId: 'grammar-9' }],
      ['item', { ...negation, itemId: '99' }],
    ])('is 404 for an unknown %s', async (_, unknown) => {
      const { body } = await answer('a2-u01-l01', {
        answers: [negation, unknown],
      }).expect(404)

      expect(body.errorCode).toBe('TASK_NOT_FOUND')
    })

    it('is 400 when an answer has another type than the exercise', async () => {
      const { body } = await answer('a2-u01-l01', {
        answers: [{ ...negation, setId: 'grammar-2' }],
      }).expect(400)

      expect(body.errorCode).toBe('ANSWER_TYPE_MISMATCH')
    })

    it('is 400 for a body that does not match the schema', async () => {
      await answer('a2-u01-l01', { answers: [] }).expect(400)
      await answer('a2-u01-l01', negation).expect(400)
      await answer('a2-u01-l01', { answers: [negation], extra: true }).expect(
        400,
      )
    })
  })
})
