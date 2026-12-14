import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Client } from 'pg'
import { openFreshDatabase } from './database/test-database.js'

describe('Database schema (e2e)', () => {
  let db: Client

  beforeAll(async () => {
    db = await openFreshDatabase()
  })

  afterAll(async () => {
    await db.end()
  })

  it('rejects wrong data and answers the product questions', async () => {
    const checks = join(import.meta.dirname, 'database', 'schema.test.sql')

    await db.query(await readFile(checks, 'utf-8'))
  })
})
