import { Injectable, Logger, type OnModuleInit } from '@nestjs/common'
import type { Lesson, Word } from '@englishpath/domain'
import { CONTENT_DIR, loadLessons } from '../content/lesson-files.js'

// Async, so a database can replace the files without changing the callers.
@Injectable()
export class LessonsRepository implements OnModuleInit {
  private readonly logger = new Logger(LessonsRepository.name)
  private readonly lessons = new Map<string, Lesson>()
  private readonly words = new Map<string, Word>()

  async onModuleInit(): Promise<void> {
    await this.load(CONTENT_DIR)
  }

  async load(contentDir: string): Promise<void> {
    const lessons = await loadLessons(contentDir)

    this.lessons.clear()
    this.words.clear()
    for (const lesson of lessons) {
      this.lessons.set(lesson.id, lesson)
      for (const word of lesson.newWords) {
        this.words.set(word.id, word)
      }
    }
    this.logger.log(`Loaded ${this.lessons.size} lessons`)
  }

  async findAll(): Promise<Lesson[]> {
    return [...this.lessons.values()]
  }

  async findById(id: string): Promise<Lesson | null> {
    return this.lessons.get(id) ?? null
  }

  async findWords(ids: string[]): Promise<Word[]> {
    return ids.flatMap((id) => this.words.get(id) ?? [])
  }
}
