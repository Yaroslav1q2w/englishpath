import { Client } from 'pg'

export async function withTransaction<T>(
  run: (db: Client) => Promise<T>,
): Promise<T> {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set, see backend/.env.example')
  }

  const db = new Client({ connectionString })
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
