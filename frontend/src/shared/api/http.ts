import type { z } from 'zod'

export class ApiError extends Error {
  readonly status: number
  readonly errorCode: string | undefined

  constructor(status: number, errorCode?: string) {
    super(`API error ${status}${errorCode ? `: ${errorCode}` : ''}`)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  signal?: AbortSignal
}

export async function request<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  { method = 'GET', body, signal }: RequestOptions = {},
): Promise<z.infer<Schema>> {
  const response = await fetch(`/api${path}`, {
    method,
    signal,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorCode(response))
  }
  return schema.parse(await response.json())
}

async function readErrorCode(response: Response): Promise<string | undefined> {
  // A proxy can answer with HTML instead of JSON: then there is no code.
  const body: unknown = await response.json().catch(() => null)
  if (typeof body === 'object' && body !== null && 'errorCode' in body) {
    return typeof body.errorCode === 'string' ? body.errorCode : undefined
  }
  return undefined
}
