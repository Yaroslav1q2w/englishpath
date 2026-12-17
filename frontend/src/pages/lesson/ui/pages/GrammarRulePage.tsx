import type { GrammarPoint, PublicLesson } from '@englishpath/domain'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { rulePageId } from '../../model/lesson-outline'
import { Emphasis } from '../grammar/Emphasis'
import { ExampleList } from '../grammar/ExampleList'
import { GrammarNotes } from '../grammar/GrammarNotes'
import { GrammarTable } from '../grammar/GrammarTable'
import { PageHeader } from './PageHeader'

interface GrammarRulePageProps {
  lesson: PublicLesson
  point: GrammarPoint
  number: number
  eyebrow: string
}

export function GrammarRulePage({
  lesson,
  point,
  number,
  eyebrow,
}: GrammarRulePageProps) {
  return (
    <div className="grid gap-10">
      <PageHeader eyebrow={eyebrow} title={point.title} />

      {number === 1 && <RuleIntro lesson={lesson} />}

      <div className="grid max-w-[65ch] gap-4 text-lg leading-relaxed">
        {point.explanation.map((paragraph) => (
          <p key={paragraph}>
            <Emphasis text={paragraph} />
          </p>
        ))}
      </div>

      {point.tables.map((table) => (
        <GrammarTable
          key={table.caption ?? table.head.join('|')}
          table={table}
        />
      ))}

      <ExampleList examples={point.examples} />
      <GrammarNotes notes={point.notes} />
    </div>
  )
}

function RuleIntro({ lesson }: { lesson: PublicLesson }) {
  const { grammar } = lesson

  return (
    <section
      aria-labelledby="grammar-topic"
      className="grid gap-5 border-t-2 border-foreground pt-5"
    >
      <div className="grid gap-2">
        <p className="text-sm font-semibold text-sage-strong">Тема уроку</p>
        <h2 id="grammar-topic" className="heading text-2xl">
          {grammar.topic}
        </h2>
        <p className="max-w-[65ch] text-lg">{grammar.summary}</p>
      </div>
      <ol aria-label="Частини правила" className="grid border-t">
        {[
          ...grammar.points.map((point, index) => ({
            title: point.title,
            pageId: rulePageId(index + 1),
          })),
          { title: 'Шпаргалка', pageId: 'cheat-sheet' },
        ].map(({ title, pageId }, index) => (
          <li key={pageId} className="border-b">
            <Link
              to={paths.lesson(lesson.id, pageId)}
              className="group grid grid-cols-[2rem_1fr] items-baseline py-2.5"
            >
              <span
                aria-hidden
                className="font-serif font-semibold text-sage-strong tabular-nums"
              >
                {index + 1}
              </span>
              <span className="decoration-sage decoration-2 underline-offset-4 group-hover:underline">
                {title}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
