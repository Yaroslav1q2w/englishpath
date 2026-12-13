import type { z } from 'zod'

export function mergePersisted<Saved extends object>(schema: z.ZodType<Saved>) {
  return <State extends Saved>(persisted: unknown, current: State): State => {
    const result = schema.safeParse(persisted)
    return result.success ? { ...current, ...result.data } : current
  }
}
