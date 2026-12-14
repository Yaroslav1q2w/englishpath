import { Client } from 'pg'
import { Env } from '../config/env.js'

export async function withTransaction<T>(
  run: (db: Client) => Promise<T>,
): Promise<T> {
  const { DATABASE_URL } = Env.parse(process.env)
  const db = new Client({ connectionString: DATABASE_URL })
  await db.connect()
  try {
    await db.query('BEGIN')
    const result = await run(db)
    await db.query('COMMIT')
    return result
  } catch (error) {
    await db.query('ROLLBACK')
    throw error
  } finally {
    await db.end()
  }
}
