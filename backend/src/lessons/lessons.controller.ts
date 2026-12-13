import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  SerializeOptions,
} from '@nestjs/common'
import {
  CheckAnswerRequest,
  CheckAnswerResult,
  LessonIdParam,
  LessonSummary,
  PublicLesson,
} from '@englishpath/domain'
import { LessonsService } from './lessons.service.js'

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessons: LessonsService) {}

  // For a list, the schema describes one item.
  @Get()
  @SerializeOptions({ schema: LessonSummary })
  getSummaries(): Promise<LessonSummary[]> {
    return this.lessons.getSummaries()
  }

  @Get(':lessonId')
  @SerializeOptions({ schema: PublicLesson })
  getLesson(
    @Param('lessonId', { schema: LessonIdParam }) lessonId: string,
  ): Promise<PublicLesson> {
    return this.lessons.getLesson(lessonId)
  }

  // 200, not 201: the answer is checked, nothing is created.
  @Post(':lessonId/answers')
  @HttpCode(200)
  @SerializeOptions({ schema: CheckAnswerResult })
  checkAnswer(
    @Param('lessonId', { schema: LessonIdParam }) lessonId: string,
    @Body({ schema: CheckAnswerRequest }) body: CheckAnswerRequest,
  ): Promise<CheckAnswerResult> {
    return this.lessons.checkAnswer(lessonId, body.taskId, body.answer)
  }
}
