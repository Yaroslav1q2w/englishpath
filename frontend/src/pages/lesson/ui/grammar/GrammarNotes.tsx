import type { GrammarNote } from '@englishpath/domain'
import { cn } from 'cn'
import {
  CircleAlert,
  Languages,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react'
import { Emphasis } from './Emphasis'

const NOTE_LOOK: Record<
  GrammarNote['kind'],
  { title: string; icon: LucideIcon; className: string }
> = {
  ukrainian: {
    title: 'Як в українській',
    icon: Languages,
    className: 'border border-l-4 border-l-sage bg-card',
  },
  attention: {
    title: 'Зверни увагу',
    icon: CircleAlert,
    className: 'bg-accent',
  },
  remember: {
    title: 'Запам’ятай',
    icon: Lightbulb,
    className: 'bg-secondary',
  },
}

export function GrammarNotes({ notes }: { notes: GrammarNote[] }) {
  if (notes.length === 0) return null

  return (
    <div className="grid gap-3">
      {notes.map((note) => {
        const { title, icon: Icon, className } = NOTE_LOOK[note.kind]
        return (
          <aside
            key={note.text}
            className={cn('flex gap-4 rounded-xl p-5', className)}
          >
            <Icon
              className="mt-0.5 size-5 shrink-0 text-sage-strong"
              aria-hidden
            />
            <div className="grid gap-1">
              <p className="font-semibold">{title}</p>
              <p className="leading-relaxed">
                <Emphasis text={note.text} />
              </p>
            </div>
          </aside>
        )
      })}
    </div>
  )
}
