import { useMemo, useState } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { cn } from 'cn'
import { Languages } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { ListenButton, SpeakButton } from '@/shared/ui/speak-button'
import { plainParagraphs } from '../../lib/text'
import { lessonWords } from '../../model/answer-text'
import { MarkedLine } from '../MarkedText'
import { PageHeader } from './PageHeader'

interface DialoguePageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function DialoguePage({ lesson, eyebrow }: DialoguePageProps) {
  const words = useMemo(() => lessonWords(lesson), [lesson])
  const [isTranslated, setIsTranslated] = useState(false)
  const { dialogue } = lesson
  if (!dialogue) return null

  const speakers = [...new Set(dialogue.lines.map(({ speaker }) => speaker))]
  const spoken = dialogue.lines.map(({ text }) =>
    plainParagraphs(text).join(' '),
  )

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow={eyebrow} title={dialogue.title} titleLang="en">
        {dialogue.situation}
      </PageHeader>

      <div className="flex flex-wrap gap-3">
        <ListenButton texts={spoken}>Прослухати весь діалог</ListenButton>
        <Button
          variant="outline"
          aria-pressed={isTranslated}
          onClick={() => setIsTranslated(!isTranslated)}
        >
          <Languages aria-hidden />
          {isTranslated ? 'Сховати переклад' : 'Показати переклад'}
        </Button>
      </div>

      <ol className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-6">
        {dialogue.lines.map((line, index) => {
          const isFirstSpeaker = speakers.indexOf(line.speaker) % 2 === 0
          return (
            <li
              key={index}
              className={cn(
                'flex max-w-[85%] items-end gap-2',
                isFirstSpeaker ? 'self-start' : 'flex-row-reverse self-end',
              )}
            >
              <div
                className={cn(
                  'grid gap-1 rounded-2xl px-4 py-3',
                  isFirstSpeaker ? 'bg-secondary' : 'bg-accent',
                )}
              >
                <p className="text-sm font-semibold text-sage-strong">
                  {line.speaker}
                </p>
                <MarkedLine
                  text={line.text}
                  words={words}
                  className="text-lg"
                />
                {isTranslated && (
                  <p className="text-muted-foreground">{line.uk}</p>
                )}
              </div>
              <SpeakButton
                text={spoken[index]}
                label={`Прослухати репліку ${index + 1}`}
                className="size-9 bg-transparent"
              />
            </li>
          )
        })}
      </ol>

      {dialogue.phrases.length > 0 && (
        <section aria-labelledby="phrases" className="grid gap-3">
          <h2 id="phrases" className="text-xl">
            Корисні фрази
          </h2>
          <ul className="divide-y rounded-xl border bg-card">
            {dialogue.phrases.map((phrase) => (
              <li
                key={phrase.en}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3"
              >
                <SpeakButton text={phrase.en} className="size-9" />
                <span className="flex-1 font-semibold" lang="en">
                  {phrase.en}
                </span>
                <span className="text-muted-foreground">{phrase.uk}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
