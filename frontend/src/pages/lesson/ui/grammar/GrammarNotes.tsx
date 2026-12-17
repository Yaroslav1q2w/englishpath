import type { GrammarNote } from '@englishpath/domain'
import { cn } from 'cn'
import { Emphasis } from './Emphasis'

const NOTE_LOOK: Record<
  GrammarNote['kind'],
  { title: string; className: string }
> = {
  ukrainian: { title: 'Як в українській', className: 'border-sage' },
  attention: { title: 'Зверни увагу', className: 'border-foreground' },
  remember: {
    title: 'Запам’ятай',
    className: 'rounded-r-md border-sage-strong bg-secondary py-3 pr-4',
  },
}

export function GrammarNotes({ notes }: { notes: GrammarNote[] }) {
  if (notes.length === 0) return null

  return (
    <div className="grid max-w-[65ch] gap-6">
      {notes.map((note) => {
        const { title, className } = NOTE_LOOK[note.kind]
        return (
          <aside
            key={note.text}
            className={cn('grid gap-1 border-l-2 py-1 pl-4', className)}
          >
            <p className="text-sm font-semibold text-sage-strong">{title}</p>
            <p className="leading-relaxed">
              <Emphasis text={note.text} />
            </p>
          </aside>
        )
      })}
    </div>
  )
}
