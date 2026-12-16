import { useMemo } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { ListenButton } from '@/shared/ui/speak-button'
import { plainParagraphs } from '../../lib/text'
import { lessonWords } from '../../model/answer-text'
import { MarkedParagraphs } from '../MarkedText'
import { PageHeader } from './PageHeader'

interface ReadingPageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function ReadingPage({ lesson, eyebrow }: ReadingPageProps) {
  const words = useMemo(() => lessonWords(lesson), [lesson])
  const { title, text } = lesson.reading

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow={eyebrow} title={title} titleLang="en">
        Прочитай текст. Натисни на підкреслене слово, щоб побачити переклад.
        Потім відповідай на питання у вправах.
      </PageHeader>
      <div>
        <ListenButton texts={plainParagraphs(text)}>
          Прослухати текст
        </ListenButton>
      </div>
      <article className="rounded-2xl border bg-card p-6 sm:p-10">
        <MarkedParagraphs
          text={text}
          words={words}
          className="max-w-[65ch] text-lg leading-[1.875rem]"
        />
      </article>
    </div>
  )
}
