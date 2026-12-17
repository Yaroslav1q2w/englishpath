import { PASS_PERCENT } from '@englishpath/domain'
import { HOME_SECTIONS } from '@/shared/config'
import { Container } from '@/shared/ui/container'

const STEPS = [
  {
    title: 'Граматика',
    text: 'Правило по частинах: таблиці, приклади з озвучкою, порівняння з українською і шпаргалка з типовими помилками.',
  },
  {
    title: 'Слова',
    text: 'Двадцять слів теми з транскрипцією і прикладом. Сховай переклад і перевір, що запам’ятав.',
  },
  {
    title: 'Читання і діалог',
    text: 'Текст і розмова на ці самі слова. Натисни на слово — побачиш переклад.',
  },
  {
    title: 'Практика',
    text: 'Вправи від вибору слова до цілих речень. Помилився — читаєш пояснення й пробуєш ще раз.',
  },
  {
    title: 'Перевір себе',
    text: `Тест з нових завдань. Від ${PASS_PERCENT}% урок пройдено й відкривається наступний.`,
  },
]

export function LessonAnatomy() {
  return (
    <section
      id={HOME_SECTIONS.lesson}
      className="scroll-mt-16 bg-primary text-primary-foreground"
    >
      <Container className="grid gap-8 py-16 lg:py-24">
        <div className="grid gap-3">
          <h2 className="heading text-3xl sm:text-4xl">Як побудований урок</h2>
          <p className="max-w-[60ch] text-lg text-primary-foreground/80">
            П’ять частин у такому порядку. План уроку завжди ліворуч: можна
            відкрити будь-яку частину, а місце, де зупинився, збережеться.
          </p>
        </div>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <ol className="grid content-start border-t border-primary-foreground/20">
            {STEPS.map(({ title, text }, index) => (
              <li
                key={title}
                className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-primary-foreground/20 py-5"
              >
                <span
                  aria-hidden
                  className="font-serif text-2xl font-semibold text-sage tabular-nums"
                >
                  {index + 1}
                </span>
                <div className="grid gap-1">
                  <h3 className="text-lg">{title}</h3>
                  <p className="max-w-[52ch] text-primary-foreground/80">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <RuleExcerpt />
        </div>
      </Container>
    </section>
  )
}

const RULE_ROWS = [
  {
    question: 'Що описує?',
    simple: 'звичку, розпорядок, факт',
    continuous: 'дію зараз або тимчасову ситуацію',
  },
  {
    question: 'Слова-підказки',
    simple: 'always, usually, every day',
    continuous: 'now, at the moment, this week',
  },
]

function RuleExcerpt() {
  return (
    <figure className="grid content-start gap-3">
      <div className="grid gap-5 rounded-md bg-card p-6 text-card-foreground shadow-lg sm:p-8">
        <p className="text-sm font-semibold text-sage-strong">
          Граматика · Правило 3 з 5
        </p>
        <h3 className="heading text-2xl">Simple чи Continuous: як вибрати</h3>
        <p>
          Обидва часи теперішні, тому українською звучать однаково. Різниця в
          тому, як ми дивимося на дію: це звичка чи те, що відбувається зараз?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b-2 border-foreground">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  <span className="sr-only">Питання</span>
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold" lang="en">
                  Present Simple
                </th>
                <th scope="col" className="py-2 font-semibold" lang="en">
                  Present Continuous
                </th>
              </tr>
            </thead>
            <tbody>
              {RULE_ROWS.map(({ question, simple, continuous }) => (
                <tr key={question} className="border-b align-top">
                  <th scope="row" className="py-2.5 pr-3 font-semibold">
                    {question}
                  </th>
                  <td className="py-2.5 pr-3">{simple}</td>
                  <td className="py-2.5">{continuous}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-l-2 border-sage pl-4">
          <span className="font-semibold">Як в українській. </span>
          «Вона носить окуляри» і «вона зараз в окулярах» — різні слова. В
          англійській — різні часи:{' '}
          <span lang="en">
            She <strong>wears</strong> glasses
          </span>{' '}
          і{' '}
          <span lang="en">
            She<strong>’s wearing</strong> glasses
          </span>
          .
        </p>
      </div>
      <figcaption className="text-sm text-primary-foreground/70">
        Фрагмент уроку «Зовнішність і характер», рівень A2
      </figcaption>
    </figure>
  )
}
