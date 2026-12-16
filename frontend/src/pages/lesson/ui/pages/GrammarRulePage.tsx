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
      className="grid gap-4 rounded-2xl bg-secondary p-6 sm:p-8"
    >
      <div className="grid gap-2">
        <p className="text-sm font-semibold text-sage-strong">Тема уроку</p>
        <h2 id="grammar-topic" className="text-2xl">
          {grammar.topic}
        </h2>
        <p className="max-w-[65ch] text-lg">{grammar.summary}</p>
      </div>
      <ol
        aria-label="Частини правила"
        className="grid list-decimal gap-1 pl-6 marker:text-sage-strong"
      >
        {grammar.points.map((point, index) => (
          <li key={point.title}>
            <Link
              to={paths.lesson(lesson.id, rulePageId(index + 1))}
              className="text-sage-strong underline decoration-sage underline-offset-4 hover:decoration-sage-strong"
            >
              {point.title}
            </Link>
          </li>
        ))}
        <li>
          <Link
            to={paths.lesson(lesson.id, 'cheat-sheet')}
            className="text-sage-strong underline decoration-sage underline-offset-4 hover:decoration-sage-strong"
          >
            Шпаргалка
          </Link>
        </li>
      </ol>
    </section>
  )
}
