import { readFile } from 'node:fs/promises'

interface Schema<T> {
  safeParse(data: unknown):
    | { success: true; data: T }
    | {
        success: false
        error: { issues: { path: PropertyKey[]; message: string }[] }
      }
}

export type JsonFileResult<T> =
  { ok: true; data: T } | { ok: false; errors: string[] }

export async function readJsonFile<T>(
  path: string,
  schema: Schema<T>,
): Promise<JsonFileResult<T>> {
  let text: string
  try {
    text = await readFile(path, 'utf-8')
  } catch (error) {
    return { ok: false, errors: [`cannot read file: ${errorMessage(error)}`] }
  }

  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (error) {
    return { ok: false, errors: [`invalid JSON: ${errorMessage(error)}`] }
  }

  const result = schema.safeParse(data)
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => {
        const where = issue.path.map(String).join('.') || '(root)'
        return `${where}: ${issue.message}`
      }),
    }
  }
  return { ok: true, data: result.data }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
