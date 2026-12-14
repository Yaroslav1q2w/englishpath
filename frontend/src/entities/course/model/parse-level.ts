import { Level } from '@englishpath/domain'

export function parseLevel(param: string | undefined): Level | undefined {
  return Level.safeParse(param?.toUpperCase()).data
}
