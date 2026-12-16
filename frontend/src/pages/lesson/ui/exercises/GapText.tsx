import { Fragment } from 'react'
import { GAP } from '@englishpath/domain'

// "She ___ glasses." with a visible blank instead of the underscores.
export function GapText({ text }: { text: string }) {
  const parts = text.split(GAP)
  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          <span
            aria-hidden
            className="mx-1 inline-block w-14 border-b-2 border-input align-baseline"
          />
          <span className="sr-only">пропуск</span>
        </>
      )}
      {part}
    </Fragment>
  ))
}
