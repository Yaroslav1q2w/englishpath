import type { ReactNode } from 'react'
import { PASS_PERCENT } from '@englishpath/domain'
import { cn } from 'cn'
import { Check } from 'lucide-react'
import { HOME_SECTIONS } from '@/shared/config'
import { Progress } from '@/shared/ui/progress'

export function LessonAnatomy() {
  return (
    <section
      id={HOME_SECTIONS.lesson}
      className="grid scroll-mt-24 gap-8 lg:gap-10"
    >
      <div className="grid gap-3">
        <h2 className="heading text-3xl sm:text-4xl">
          Один урок, п’ять кроків
        </h2>
        <p className="max-w-[60ch] text-lg text-muted-foreground">
          Від правила до власних відповідей. План уроку завжди поруч: відкривай
          будь-який розділ, а місце в уроці зберігається, навіть якщо закрити
          вкладку.
        </p>
      </div>
      <ol className="grid gap-4 lg:grid-cols-6">
        <Step
          title="Граматика"
          text="Правило по частинах і простими словами: таблиці, приклади з озвучкою, порівняння з українською."
          className="lg:col-span-4"
        >
          <GrammarPreview />
        </Step>
        <Step
          title="Слова"
          text="Картки з перекладом і транскрипцією, потім вправи."
          className="lg:col-span-2"
        >
          <WordsPreview />
        </Step>
        <Step
          title="Читання"
          text="Текст зі словами уроку. Натисни на слово — побачиш переклад."
          className="lg:col-span-3"
        >
          <ReadingPreview />
        </Step>
        <Step
          title="Практика"
          text="Від вибору перекладу до цілих речень. Помилився — бачиш пояснення й виправляєш."
          className="lg:col-span-3"
        >
          <PracticePreview />
        </Step>
        <Step
          title="Перевір себе"
          text={`Тест наприкінці уроку. Від ${PASS_PERCENT}% урок пройдено й відкривається наступний.`}
          className="lg:col-span-6 lg:grid-cols-2 lg:items-center"
        >
          <SummaryPreview />
        </Step>
      </ol>
    </section>
  )
}

interface StepProps {
  title: string
  text: string
  className: string
  children: ReactNode
}

function Step({ title, text, className, children }: StepProps) {
  return (
    <li
      className={cn(
        'grid content-between gap-6 rounded-2xl border bg-card p-6 sm:p-8',
        className,
      )}
    >
      <div className="grid gap-1">
        <h3 className="heading text-xl">{title}</h3>
        <p className="max-w-[44ch] text-muted-foreground">{text}</p>
      </div>
      <div aria-hidden>{children}</div>
    </li>
  )
}

function WordsPreview() {
  return (
    <div className="grid justify-items-center gap-1 rounded-lg bg-secondary px-4 py-8 text-center">
      <span className="text-4xl font-semibold" lang="en">
        curly hair
      </span>
      <span className="text-muted-foreground">/ˌkɜː.li ˈheə/</span>
      <span className="text-lg font-semibold text-sage-strong">
        кучеряве волосся
      </span>
    </div>
  )
}

const GRAMMAR_ROWS = [
  { when: 'Зазвичай', start: 'He ', form: 'wears', end: ' glasses.' },
  { when: 'Зараз', start: 'He ', form: 'is wearing', end: ' a red jacket.' },
]

function GrammarPreview() {
  return (
    <div className="grid gap-4">
      <dl className="grid divide-y rounded-lg border">
        {GRAMMAR_ROWS.map(({ when, start, form, end }) => (
          <div
            key={when}
            className="grid gap-x-4 p-4 sm:grid-cols-[7rem_1fr] sm:items-baseline"
          >
            <dt className="text-sm text-muted-foreground">{when}</dt>
            <dd className="text-lg" lang="en">
              {start}
              <mark className="rounded-sm bg-secondary px-1 font-semibold text-foreground">
                {form}
              </mark>
              {end}
            </dd>
          </div>
        ))}
      </dl>
      <p className="flex flex-wrap gap-x-4 gap-y-1" lang="en">
        <span className="text-destructive line-through">She working now.</span>
        <span className="text-success">She is working now.</span>
      </p>
    </div>
  )
}

function ReadingPreview() {
  return (
    <div className="grid gap-3 pb-12" lang="en">
      <p className="text-lg font-semibold">My flatmates</p>
      <p className="text-lg/8">
        Max is tall and slim. He has straight hair and a beard. He works in IT
        and he is very{' '}
        <span className="relative inline-block">
          <span className="border-b-2 border-dotted border-sage">
            hard-working
          </span>
          <span
            className="absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded-lg border bg-popover px-3 py-1 text-base font-semibold whitespace-nowrap shadow-md"
            lang="uk"
          >
            працьовитий
          </span>
        </span>
        .
      </p>
    </div>
  )
}

const OPTIONS = [
  { text: 'сміливий', isAnswer: false },
  { text: 'сором’язливий', isAnswer: true },
  { text: 'щедрий', isAnswer: false },
]

function PracticePreview() {
  return (
    <div className="grid gap-3">
      <span className="text-2xl font-semibold" lang="en">
        shy
      </span>
      <div className="grid gap-2">
        {OPTIONS.map(({ text, isAnswer }) => (
          <span
            key={text}
            className={cn(
              'flex min-h-12 items-center justify-between rounded-lg border px-4',
              isAnswer &&
                'border-success bg-success-soft font-semibold text-success',
            )}
          >
            {text}
            {isAnswer && <Check className="size-5" />}
          </span>
        ))}
      </div>
    </div>
  )
}

function SummaryPreview() {
  return (
    <div className="grid gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-4xl font-semibold tabular-nums">86%</span>
        <span className="font-semibold">Урок пройдено</span>
      </div>
      <Progress value={86} />
    </div>
  )
}
