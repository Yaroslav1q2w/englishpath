import { Fragment } from 'react'
import { parseEmphasis } from '@englishpath/domain'

// A non-breaking hyphen keeps an ending like "-s" on one line in narrow cells.
const keepEndings = (text: string) => text.replace(/(^|\s)-(?=\p{L})/gu, '$1‑')

export function Emphasis({ text }: { text: string }) {
  return parseEmphasis(text).map((segment, index) =>
    segment.strong ? (
      <mark
        key={index}
        className="rounded-sm bg-sage/25 px-0.5 font-semibold text-foreground"
      >
        {keepEndings(segment.text)}
      </mark>
    ) : (
      <Fragment key={index}>{keepEndings(segment.text)}</Fragment>
    ),
  )
}
