import { useEffect, useId, useMemo, useState } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { cn } from 'cn'
import { Eye, Languages } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { ListenButton, SpeakButton } from '@/shared/ui/speak-button'
import { spokenLines } from '../../lib/text'
import { lessonWords } from '../../model/answer-text'
import { markVisited } from '../../model/lesson-session.store'
import { MarkedLine } from '../MarkedText'
import { Block } from './Block'

type Dialogue = NonNullable<PublicLesson['dialogue']>

interface DialogueTextProps {
  lesson: PublicLesson
  id: string
  isListened: boolean
}

export function DialogueText({ lesson, id, isListened }: DialogueTextProps) {
  const [isOpened, setIsOpened] = useState(false)
  const { dialogue } = lesson
  if (!dialogue) return null

  return (
    <Block
      id={id}
      eyebrow="Текст діалогу"
      title={dialogue.title}
      titleLang="en"
      intro={dialogue.situation}
    >
      {isListened || isOpened ? (
        <DialogueScript lesson={lesson} dialogue={dialogue} id={id} />
      ) : (
        <div className="grid justify-items-start gap-3 border-l-2 border-sage py-1 pl-4">
          <p className="max-w-[60ch]">
            Текст відкриється, коли перевіриш відповіді на слух. Якщо не
            виходить почути, відкрий його зараз.
          </p>
          <Button variant="outline" onClick={() => setIsOpened(true)}>
            <Eye aria-hidden />
            Показати текст діалогу
          </Button>
        </div>
      )}
    </Block>
  )
}

interface DialogueScriptProps {
  lesson: PublicLesson
  dialogue: Dialogue
  id: string
}

function DialogueScript({ lesson, dialogue, id }: DialogueScriptProps) {
  const words = useMemo(() => lessonWords(lesson), [lesson])
  const phrasesId = useId()
  const [isTranslated, setIsTranslated] = useState(false)

  useEffect(() => {
    markVisited(lesson.id, id)
  }, [lesson.id, id])

  const speakers = [...new Set(dialogue.lines.map(({ speaker }) => speaker))]
  const spoken = spokenLines(dialogue)

  return (
    <>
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

      <ol className="grid gap-5 border-y py-6">
        {dialogue.lines.map((line, index) => {
          const isFirstSpeaker = speakers.indexOf(line.speaker) % 2 === 0
          return (
            <li
              key={index}
              className="grid grid-cols-[4.5rem_1fr_auto] items-start gap-x-3 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-5"
            >
              <p
                className={cn(
                  'pt-1.5 font-semibold',
                  isFirstSpeaker ? 'text-foreground' : 'text-sage-strong',
                )}
              >
                {line.speaker}
              </p>
              <div className="grid gap-1">
                <MarkedLine
                  text={line.text}
                  words={words}
                  className="font-serif text-xl leading-8"
                />
                {isTranslated && (
                  <p className="text-muted-foreground">{line.uk}</p>
                )}
              </div>
              <SpeakButton
                text={spoken[index]}
                label={`Прослухати репліку ${index + 1}`}
                className="size-9"
              />
            </li>
          )
        })}
      </ol>

      {dialogue.phrases.length > 0 && (
        <section aria-labelledby={phrasesId} className="grid gap-3">
          <h3 id={phrasesId} className="heading text-xl">
            Корисні фрази
          </h3>
          <ul className="divide-y border-y">
            {dialogue.phrases.map((phrase) => (
              <li
                key={phrase.en}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
              >
                <SpeakButton text={phrase.en} className="size-9" />
                <span
                  className="flex-1 font-serif text-lg font-semibold"
                  lang="en"
                >
                  {phrase.en}
                </span>
                <span className="text-muted-foreground">{phrase.uk}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
