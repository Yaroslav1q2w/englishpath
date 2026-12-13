import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import {
  type Answer,
  type CheckAnswerResult,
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

  async checkAnswer(
    lessonId: string,
    taskId: string,
    answer: Answer,
  ): Promise<CheckAnswerResult> {
    const lesson = await this.findLesson(lessonId)
    const task = lessonTasks(lesson).find(
      (item) => item.taskId === taskId,
    )?.task
    if (!task) {
      throw new NotFoundException('Task not found', {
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
      correct: checkAnswer(task, answer),
      correctAnswer: correctAnswer(task),
    }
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
