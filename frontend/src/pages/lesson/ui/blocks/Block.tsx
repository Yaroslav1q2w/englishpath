import type { ReactNode } from 'react'
import { blockTitleId } from '../../lib/block-title'

interface BlockProps {
  id: string
  eyebrow?: string
  title: string
  titleLang?: 'en'
  intro?: ReactNode
  children: ReactNode
}

export function Block({
  id,
  eyebrow,
  title,
  titleLang,
  intro,
  children,
}: BlockProps) {
  return (
    <section
      id={id}
      aria-labelledby={blockTitleId(id)}
      className="grid scroll-mt-24 gap-6 border-t-2 border-foreground pt-6"
    >
      <header className="grid gap-2">
        {eyebrow && (
          <p className="text-sm font-semibold text-sage-strong">{eyebrow}</p>
        )}
        <h2
          id={blockTitleId(id)}
          tabIndex={-1}
          lang={titleLang}
          className="heading text-2xl outline-none sm:text-3xl"
        >
          {title}
        </h2>
        {intro && <div className="max-w-[65ch] text-lg">{intro}</div>}
      </header>
      {children}
    </section>
  )
}
