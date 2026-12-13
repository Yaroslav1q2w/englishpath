import type { ReactNode } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { Check, X } from 'lucide-react'
import { Button } from '@/shared/ui/button'

interface GrammarStepProps {
  lesson: PublicLesson
  onDone: () => void
}

export function GrammarStep({ lesson, onDone }: GrammarStepProps) {
  const { grammar } = lesson

  return (
    <div className="grid gap-8">
      <header className="grid gap-2">
        <h1 className="text-2xl">{grammar.topic}</h1>
        <p className="text-lg">{grammar.summary}</p>
      </header>

      <Section title="Коли вживаємо">
        <ul className="grid list-disc gap-2 pl-5 marker:text-sage">
          {grammar.usage.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section title="Як утворюємо">
        <dl className="grid gap-2">
          {grammar.formation.map((form) => (
            <div
              key={form.label}
              className="grid gap-1 rounded-lg border bg-card p-4"
            >
              <dt className="font-semibold">{form.label}</dt>
              <dd className="text-muted-foreground">{form.pattern}</dd>
              <dd>
                <span lang="en">{form.example.en}</span>
                <span className="block text-sm text-muted-foreground">
                  {form.example.uk}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Приклади">
        <ul className="grid gap-3">
          {grammar.examples.map((example) => (
            <li key={example.en}>
              <span lang="en">{example.en}</span>
              <span className="block text-sm text-muted-foreground">
                {example.uk}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {grammar.commonMistakes.length > 0 && (
        <Section title="Типові помилки">
          <ul className="grid gap-4">
            {grammar.commonMistakes.map((mistake) => (
              <li key={mistake.wrong} className="grid gap-1">
                <p className="flex gap-2 text-destructive">
                  <X
                    className="mt-0.5 size-5 shrink-0"
                    aria-label="Неправильно:"
                  />
                  <s lang="en">{mistake.wrong}</s>
                </p>
                <p className="flex gap-2 text-success">
                  <Check
                    className="mt-0.5 size-5 shrink-0"
                    aria-label="Правильно:"
                  />
                  <span lang="en">{mistake.right}</span>
                </p>
                <p className="pl-7 text-sm text-muted-foreground">
                  {mistake.note}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {grammar.tip && (
        <div className="grid gap-1 rounded-lg bg-secondary p-5">
          <h2 className="text-base">Щоб запам’ятати</h2>
          <p>{grammar.tip}</p>
        </div>
      )}

      <Button className="w-full" onClick={onDone}>
        Далі
      </Button>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  )
}
