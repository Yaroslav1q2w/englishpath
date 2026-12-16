import { useId } from 'react'
import { type Example, plainText } from '@englishpath/domain'
import { SpeakButton } from '@/shared/ui/speak-button'
import { Emphasis } from './Emphasis'

export function ExampleList({ examples }: { examples: Example[] }) {
  const titleId = useId()
  if (examples.length === 0) return null

  return (
    <section className="grid gap-3">
      <h2 id={titleId} className="text-xl">
        Приклади
      </h2>
      <ul
        aria-labelledby={titleId}
        className="divide-y rounded-xl border bg-card"
      >
        {examples.map((example) => {
          const sentence = plainText(example.en)
          return (
            <li key={example.en} className="flex items-center gap-4 px-5 py-3">
              <div className="grid flex-1 gap-0.5">
                <span lang="en" className="text-lg">
                  <Emphasis text={example.en} />
                </span>
                <span className="text-muted-foreground">{example.uk}</span>
              </div>
              <SpeakButton text={sentence} label={`Прослухати: ${sentence}`} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
