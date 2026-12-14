import { glob } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { WordTopic } from '@englishpath/domain'
import { readJsonFile } from '../content/json-file.js'
import { CONTENT_DIR } from '../content/lesson-files.js'

const TOPICS_DIR = join(CONTENT_DIR, 'words')

export async function readTopics(
  dir = TOPICS_DIR,
): Promise<{ topics: WordTopic[]; errors: string[] }> {
  const files: string[] = []
  for await (const file of glob('*.json', { cwd: dir })) {
    files.push(file)
  }

  const topics: WordTopic[] = []
  const errors: string[] = []
  for (const file of files.sort()) {
    const result = await readJsonFile(join(dir, file), WordTopic)
    const expectedId = basename(file, '.json')
    if (!result.ok) {
      errors.push(...result.errors.map((error) => `${file}: ${error}`))
    } else if (result.data.id !== expectedId) {
      errors.push(
        `${file}: id "${result.data.id}" does not match the file name (expected "${expectedId}")`,
      )
    } else {
      topics.push(result.data)
    }
  }
  return { topics, errors }
}

export function findRepeatedWords(
  topics: WordTopic[],
  lessonWordIds: string[],
): string[] {
  const describedIn = new Map(lessonWordIds.map((id) => [id, 'a lesson']))
  const errors: string[] = []
  for (const topic of topics) {
    for (const { id } of topic.words) {
      const place = describedIn.get(id)
      if (place === undefined) {
        describedIn.set(id, `topic "${topic.id}"`)
      } else {
        errors.push(
          `topic "${topic.id}": word "${id}" is already described in ${place}`,
        )
      }
    }
  }
  return errors
}
