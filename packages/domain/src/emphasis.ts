// She work**s** — the part of a grammar example to notice.
const MARK = '**'

export interface EmphasisSegment {
  text: string
  strong: boolean
}

export function parseEmphasis(text: string): EmphasisSegment[] {
  return text
    .split(MARK)
    .map((part, index) => ({ text: part, strong: index % 2 === 1 }))
    .filter((segment) => segment.text.length > 0)
}

export function plainText(text: string): string {
  return text.replaceAll(MARK, '')
}

export function hasUnclosedEmphasis(text: string): boolean {
  return text.split(MARK).length % 2 === 0
}
