import { Controller, Get, Param, SerializeOptions } from '@nestjs/common'
import { PublicTopic, TopicIdParam, TopicSummary } from '@englishpath/domain'
import { TopicsService } from './topics.service.js'

@Controller('topics')
export class TopicsController {
  constructor(private readonly topics: TopicsService) {}

  @Get()
  @SerializeOptions({ schema: TopicSummary })
  getSummaries(): Promise<TopicSummary[]> {
    return this.topics.getSummaries()
  }

  @Get(':topicId')
  @SerializeOptions({ schema: PublicTopic })
  getTopic(
    @Param('topicId', { schema: TopicIdParam }) topicId: string,
  ): Promise<PublicTopic> {
    return this.topics.getTopic(topicId)
  }
}
