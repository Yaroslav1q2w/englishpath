const rules = new Intl.PluralRules('uk')

export function plural(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const form = { one, few, many }[rules.select(count) as string] ?? many
  return `${count} ${form}`
}
