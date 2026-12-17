import type { PublicLesson } from '@englishpath/domain'
import { SpeakButton } from '@/shared/ui/speak-button'
import { PageHeader } from './PageHeader'

interface WarmUpPageProps {
  lesson: PublicLesson
  eyebrow: string
}

export function WarmUpPage({ lesson, eyebrow }: WarmUpPageProps) {
  const questions = lesson.warmUp?.questions ?? []

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow={eyebrow} title="Розминка">
        Подумай над питаннями й відповідай уголос, повними реченнями. Тут нічого
        не перевіряємо: це розігрів перед уроком.
      </PageHeader>

      <ol className="divide-y border-y">
        {questions.map((question, index) => (
          <li key={question.en} className="flex items-start gap-4 py-5">
            <span
              aria-hidden
              className="w-6 shrink-0 font-serif text-2xl leading-7 font-semibold text-sage-strong tabular-nums"
            >
              {index + 1}
            </span>
            <div className="grid flex-1 gap-1">
              <p className="font-serif text-xl font-semibold" lang="en">
                {question.en}
              </p>
              <p className="text-muted-foreground">{question.uk}</p>
            </div>
            <SpeakButton text={question.en} label="Прослухати питання" />
          </li>
        ))}
      </ol>

      {lesson.reviewWords.length > 0 && (
        <section aria-labelledby="review-words" className="grid gap-3">
          <div className="grid gap-1">
            <h2 id="review-words" className="heading text-xl">
              Слова з попередніх уроків
            </h2>
            <p>Вони зустрінуться в тексті й вправах. Пригадай переклад.</p>
          </div>
          <ul className="grid gap-x-8 border-t sm:grid-cols-2">
            {lesson.reviewWords.map((word) => (
              <li
                key={word.id}
                className="flex items-baseline justify-between gap-4 border-b py-2.5"
              >
                <span className="font-serif text-lg font-semibold" lang="en">
                  {word.word}
                </span>
                <span>{word.translation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
