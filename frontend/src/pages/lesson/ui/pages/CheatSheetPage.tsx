import type { PublicLesson } from '@englishpath/domain'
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
          <h2 className="heading text-xl">Типові помилки</h2>
          <MistakeList mistakes={grammar.commonMistakes} />
        </section>
      )}

      {grammar.tip && (
        <aside className="grid max-w-[65ch] gap-1 rounded-r-md border-l-2 border-sage-strong bg-secondary py-3 pr-4 pl-4">
          <h2 className="text-sm font-semibold text-sage-strong">
            Щоб запам’ятати
          </h2>
          <p className="leading-relaxed">
            <Emphasis text={grammar.tip} />
          </p>
        </aside>
      )}
    </div>
  )
}
