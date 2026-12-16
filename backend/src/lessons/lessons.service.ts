import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import {
  type CheckAnswersRequest,
  type CheckAnswersResult,
  ERROR_CODES,
  type Lesson,
  type LessonSummary,
  type PublicLesson,
  checkAnswer,
  correctAnswer,
  lessonTasks,
} from '@englishpath/domain'
import { LessonsRepository } from './lessons.repository.js'
import { toLessonSummary, toPublicLesson } from './public-lesson.js'

@Injectable()
export class LessonsService {
  constructor(private readonly repository: LessonsRepository) {}

  async getSummaries(): Promise<LessonSummary[]> {
    const lessons = await this.repository.findAll()
    return lessons.map(toLessonSummary)
  }

  async getLesson(lessonId: string): Promise<PublicLesson> {
    const lesson = await this.findLesson(lessonId)
    const reviewWords = await this.repository.findWords(lesson.reviewWords)
    return toPublicLesson(lesson, reviewWords)
  }

  async checkAnswers(
    lessonId: string,
    answers: CheckAnswersRequest['answers'],
  ): Promise<CheckAnswersResult> {
    const lesson = await this.findLesson(lessonId)
    const tasks = new Map(
      lessonTasks(lesson).map((item) => [
        taskKey(item.setId, item.itemId),
        item.task,
      ]),
    )
    const results = answers.map(({ setId, itemId, answer }) => {
      const task = tasks.get(taskKey(setId, itemId))
      if (!task) {
        throw new NotFoundException(`Task ${setId}/${itemId} not found`, {
          errorCode: ERROR_CODES.taskNotFound,
        })
      }
      if (answer.type !== task.type) {
        throw new BadRequestException(
          `Expected an answer of type ${task.type}, got ${answer.type}`,
          { errorCode: ERROR_CODES.answerTypeMismatch },
        )
      }
      return {
        setId,
        itemId,
        correct: checkAnswer(task, answer),
        correctAnswer: correctAnswer(task),
        explanation: task.explanation ?? null,
      }
    })
    return { results }
  }

  private async findLesson(lessonId: string): Promise<Lesson> {
    const lesson = await this.repository.findById(lessonId)
    if (!lesson) {
      throw new NotFoundException('Lesson not found', {
        errorCode: ERROR_CODES.lessonNotFound,
      })
    }
    return lesson
  }
}

function taskKey(setId: string, itemId: string): string {
  return `${setId}/${itemId}`
}
