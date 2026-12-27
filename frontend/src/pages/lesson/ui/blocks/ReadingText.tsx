import { useMemo } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { ListenButton } from '@/shared/ui/speak-button'
import { plainParagraphs } from '../../lib/text'
import { lessonWords } from '../../model/answer-text'
import { MarkedParagraphs } from '../MarkedText'
import { Block } from './Block'

interface ReadingTextProps {
  lesson: PublicLesson
  id: string
}

export function ReadingText({ lesson, id }: ReadingTextProps) {
  const words = useMemo(() => lessonWords(lesson), [lesson])
  const { title, text } = lesson.reading

  return (
    <Block
      id={id}
      eyebrow="Текст"
      title={title}
      titleLang="en"
      intro="Прочитай текст. Натисни на підкреслене слово, щоб побачити переклад. Питання до тексту — нижче."
    >
      <div>
        <ListenButton texts={plainParagraphs(text)}>
          Прослухати текст
        </ListenButton>
      </div>
      <article className="border-y py-8">
        <MarkedParagraphs
          text={text}
          words={words}
          className="max-w-[62ch] font-serif text-xl leading-9"
        />
      </article>
    </Block>
  )
}
