import { Injectable, NotFoundException } from '@nestjs/common'
import {
  ERROR_CODES,
  type PublicTopic,
  type TopicSummary,
} from '@englishpath/domain'
import { TopicsRepository } from './topics.repository.js'

@Injectable()
export class TopicsService {
  constructor(private readonly repository: TopicsRepository) {}

  getSummaries(): Promise<TopicSummary[]> {
    return this.repository.findSummaries()
  }

  async getTopic(topicId: string): Promise<PublicTopic> {
    const topic = await this.repository.findById(topicId)
    if (!topic) {
      throw new NotFoundException('Topic not found', {
        errorCode: ERROR_CODES.topicNotFound,
      })
    }
    return topic
  }
}
