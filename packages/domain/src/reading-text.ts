// [worked](work-verb)
const WORD_REF = /\[([^\]]+)\]\(([^)]+)\)/g

export interface TextSegment {
  text: string
  wordId?: string
}

export function parseReadingText(text: string): TextSegment[][] {
  return text.split(/\n{2,}/).map(parseParagraph)
}

export function wordRefs(text: string): string[] {
  return parseParagraph(text).flatMap((segment) => segment.wordId ?? [])
}

function parseParagraph(paragraph: string): TextSegment[] {
  const segments: TextSegment[] = []
  let end = 0
  for (const match of paragraph.matchAll(WORD_REF)) {
    if (match.index > end) {
      segments.push({ text: paragraph.slice(end, match.index) })
    }
    segments.push({ text: match[1], wordId: match[2] })
    end = match.index + match[0].length
  }
  if (end < paragraph.length) {
    segments.push({ text: paragraph.slice(end) })
  }
  return segments
}
