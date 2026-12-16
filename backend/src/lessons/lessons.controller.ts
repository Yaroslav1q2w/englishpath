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
  CheckAnswersRequest,
  CheckAnswersResult,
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

  // 200, not 201: the answers are checked, nothing is created.
  @Post(':lessonId/answers')
  @HttpCode(200)
  @SerializeOptions({ schema: CheckAnswersResult })
  checkAnswers(
    @Param('lessonId', { schema: LessonIdParam }) lessonId: string,
    @Body({ schema: CheckAnswersRequest }) body: CheckAnswersRequest,
  ): Promise<CheckAnswersResult> {
    return this.lessons.checkAnswers(lessonId, body.answers)
  }
}
