import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { Env } from './config/env.js'
import { HealthModule } from './health/health.module.js'
import { LessonsModule } from './lessons/lessons.module.js'
import { WordsModule } from './words/words.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: Env }),
    HealthModule,
    LessonsModule,
    WordsModule,
  ],
})
export class AppModule {}
