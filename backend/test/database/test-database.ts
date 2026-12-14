import { glob, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Client } from 'pg'
import { Env } from '../../src/config/env.js'

const MIGRATIONS_DIR = join(
  import.meta.dirname,
  '../../src/database/migrations',
)

export async function openFreshDatabase(): Promise<Client> {
  const { DATABASE_URL } = Env.parse(process.env)
  if (!new URL(DATABASE_URL).pathname.endsWith('_test')) {
    throw new Error('Tests erase the database, so its name must end with _test')
  }

  const db = new Client({ connectionString: DATABASE_URL })
  await db.connect()
  await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
  for (const file of await migrationFiles()) {
    await db.query(await readFile(join(MIGRATIONS_DIR, file), 'utf-8'))
  }
  return db
}

async function migrationFiles(): Promise<string[]> {
  const files: string[] = []
  for await (const file of glob('*.sql', { cwd: MIGRATIONS_DIR })) {
    files.push(file)
  }
  return files.sort()
}
