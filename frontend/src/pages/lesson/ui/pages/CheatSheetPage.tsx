import type { PublicLesson } from '@englishpath/domain'
import { Lightbulb } from 'lucide-react'
import { Emphasis } from '../grammar/Emphasis'
import { GrammarTable } from '../grammar/GrammarTable'
import { MistakeList } from '../grammar/MistakeList'
import { PageHeader } from './PageHeader'

interface CheatSheetPageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function CheatSheetPage({ lesson, eyebrow }: CheatSheetPageProps) {
  const { grammar } = lesson

  return (
    <div className="grid gap-10">
      <PageHeader eyebrow={eyebrow} title="Шпаргалка">
        {grammar.topic} — коротко, на одній сторінці. Повертайся сюди, коли
        робиш вправи.
      </PageHeader>

      <GrammarTable table={grammar.cheatSheet} />

      {grammar.commonMistakes.length > 0 && (
        <section className="grid gap-3">
          <h2 className="text-xl">Типові помилки</h2>
          <MistakeList mistakes={grammar.commonMistakes} />
        </section>
      )}

      {grammar.tip && (
        <aside className="flex gap-4 rounded-xl bg-secondary p-5">
          <Lightbulb
            className="mt-0.5 size-5 shrink-0 text-sage-strong"
            aria-hidden
          />
          <div className="grid gap-1">
            <h2 className="text-base">Щоб запам’ятати</h2>
            <p className="leading-relaxed">
              <Emphasis text={grammar.tip} />
            </p>
          </div>
        </aside>
      )}
    </div>
  )
}
