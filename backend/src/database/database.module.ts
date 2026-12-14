import { Logger, Module, type OnModuleDestroy } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Pool } from 'pg'
import type { Env } from '../config/env.js'

@Module({
  providers: [
    {
      provide: Pool,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        new Pool({
          connectionString: config.get('DATABASE_URL', { infer: true }),
        }),
    },
  ],
  exports: [Pool],
})
export class DatabaseModule implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseModule.name)

  constructor(private readonly pool: Pool) {
    // Without a listener, a lost idle connection would stop the whole process.
    pool.on('error', (error) => this.logger.error(error.message))
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end()
  }
}
