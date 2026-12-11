/**
 * Validates every lesson file in content/.
 * Run from backend/: npm run content:validate
 */
import { join } from 'node:path'

// src/content/ (or dist/content/ after build): three levels up is the repository root
export const CONTENT_DIR = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'content',
)

/** Return full paths of all lesson-*.json files under contentDir, sorted. */
export async function findLessonFiles(contentDir: string): Promise<string[]> {
  // TODO:
  // 1. glob('**/lesson-*.json', { cwd: contentDir }) з 'node:fs/promises' — вбудований glob у Node.
  //    Він повертає async-ітератор: збери результати через Array.fromAsync(...).
  // 2. Відсортуй (.sort()), щоб порядок був стабільним.
  // 3. Перетвори в повні шляхи: join(contentDir, file).
  throw new Error(`Not implemented: findLessonFiles(${contentDir})`)
}

/** Validate one lesson file. Return error messages; an empty array means the file is OK. */
export async function validateFile(path: string): Promise<string[]> {
  // TODO:
  // 1. Прочитай файл: readFile(path, 'utf-8') з 'node:fs/promises'.
  // 2. JSON.parse кидає SyntaxError, якщо JSON зламаний: обгорни в try / catch.
  // 3. Lesson.safeParse(data) не кидає помилку, а повертає { success: true, data }
  //    або { success: false, error }. Імпорт: import { Lesson } from './lesson.schema.js'
  //    (в ESM пишемо .js навіть для .ts-файлів: так буде називатися файл після збірки).
  // 4. Помилки: z.prettifyError(result.error) з 'zod' робить з них читабельний текст.
  // 5. Бонус: перевір, що id уроку збігається зі шляхом: a2/unit-01/lesson-01.json -> a2-u01-l01.
  throw new Error(`Not implemented: validateFile(${path})`)
}

async function main(): Promise<number> {
  // TODO:
  // 1. const files = await findLessonFiles(CONTENT_DIR)
  // 2. Для кожного файлу виклич validateFile і надрукуй OK або помилки (console.log / console.error).
  //    Шлях коротше друкувати відносно CONTENT_DIR: relative(CONTENT_DIR, file) з 'node:path'.
  // 3. Поверни 1, якщо хоч один файл з помилками, інакше 0: CI дивиться на код виходу.
  throw new Error('Not implemented: main()')
}

// Runs only when this file is started directly (node dist/content/validate-content.js),
// not when a test imports its functions.
if (import.meta.main) {
  process.exitCode = await main()
}
