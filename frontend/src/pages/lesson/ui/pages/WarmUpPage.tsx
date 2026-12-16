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

      <ol className="grid gap-3">
        {questions.map((question, index) => (
          <li
            key={question.en}
            className="flex items-start gap-4 rounded-xl border bg-card p-5"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold">
              {index + 1}
            </span>
            <div className="grid flex-1 gap-1">
              <p className="text-lg font-semibold" lang="en">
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
            <h2 id="review-words" className="text-lg">
              Слова з попередніх уроків
            </h2>
            <p className="text-muted-foreground">
              Вони зустрінуться в тексті й вправах. Пригадай переклад.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {lesson.reviewWords.map((word) => (
              <li key={word.id} className="rounded-lg bg-secondary px-3 py-2">
                <span className="font-semibold" lang="en">
                  {word.word}
                </span>{' '}
                — {word.translation}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
