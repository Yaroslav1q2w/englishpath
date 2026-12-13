import { Injectable, Logger, type OnModuleInit } from '@nestjs/common'
import type { Lesson, Word } from '@englishpath/domain'
import {
  CONTENT_DIR,
  checkWordReferences,
  findLessonFiles,
  validateFile,
} from '../content/lesson-files.js'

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
    const loaded: Lesson[] = []
    for (const file of await findLessonFiles(contentDir)) {
      const result = await validateFile(file)
      if (!result.ok) {
        throw new Error(`Invalid lesson ${file}:\n${result.errors.join('\n')}`)
      }
      loaded.push(result.lesson)
    }
    const errors = checkWordReferences(loaded)
    if (errors.length > 0) {
      throw new Error(`Invalid lessons:\n${errors.join('\n')}`)
    }

    this.lessons.clear()
    this.words.clear()
    for (const lesson of loaded) {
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
