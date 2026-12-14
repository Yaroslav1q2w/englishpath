import { z } from 'zod'

export const Env = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().int().default(3000),
})
export type Env = z.infer<typeof Env>
