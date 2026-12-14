import { Module } from '@nestjs/common'
import { DatabaseModule } from '../database/database.module.js'
import { TopicsController } from './topics.controller.js'
import { TopicsRepository } from './topics.repository.js'
import { TopicsService } from './topics.service.js'

@Module({
  imports: [DatabaseModule],
  controllers: [TopicsController],
  providers: [TopicsService, TopicsRepository],
})
export class WordsModule {}
