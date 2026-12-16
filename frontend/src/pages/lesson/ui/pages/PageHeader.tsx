import type { ReactNode } from 'react'

export const PAGE_TITLE_ID = 'lesson-page-title'

interface PageHeaderProps {
  eyebrow: string
  title: string
  titleLang?: 'en'
  children?: ReactNode
}

export function PageHeader({
  eyebrow,
  title,
  titleLang,
  children,
}: PageHeaderProps) {
  return (
    <header className="grid gap-2">
      <p className="text-sm font-semibold text-sage-strong">{eyebrow}</p>
      <h1
        id={PAGE_TITLE_ID}
        tabIndex={-1}
        lang={titleLang}
        className="text-3xl outline-none"
      >
        {title}
      </h1>
      {children && (
        <div className="max-w-[65ch] text-lg text-muted-foreground">
          {children}
        </div>
      )}
    </header>
  )
}

export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-background/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
      {children}
    </div>
  )
}
