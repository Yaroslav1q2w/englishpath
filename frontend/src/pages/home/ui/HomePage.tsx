import { PASS_PERCENT } from '@englishpath/domain'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Container } from '@/shared/ui/container'
import { LessonAnatomy } from './LessonAnatomy'
import { LevelPath } from './LevelPath'
import { NextLesson } from './NextLesson'
import { PacePlanner } from './PacePlanner'

export function HomePage() {
  return (
    <>
      <title>EnglishPath — англійська українською від A1 до B2</title>
      <section className="overflow-x-clip border-b bg-muted">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24 xl:gap-20">
          <div className="grid content-start gap-6">
            <p className="text-sm font-semibold text-sage-strong">
              Англійська українською · A1–B2
            </p>
            <h1 className="heading text-4xl sm:text-6xl lg:text-5xl xl:text-6xl">
              <span className="whitespace-nowrap">Від перших фраз</span>{' '}
              <span className="whitespace-nowrap">
                до{' '}
                <span className="bg-[linear-gradient(to_top,transparent_18%,--alpha(var(--color-sage)/40%)_18%_46%,transparent_46%)] px-1">
                  вільної розмови
                </span>
              </span>
            </h1>
            <p className="max-w-[52ch] text-lg">
              Урок — це одна тема: правило по частинах, 20 нових слів, текст,
              діалог і вправи. Наприкінці тест: від {PASS_PERCENT}%
              відкривається наступний урок.
            </p>
            <Link
              to={paths.words()}
              className="w-fit rounded-sm font-medium underline decoration-sage underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
            >
              Або вчи слова за темами у словнику
            </Link>
          </div>
          <NextLesson />
        </Container>
      </section>
      <Container className="py-16 lg:py-24">
        <LevelPath />
      </Container>
      <LessonAnatomy />
      <Container className="py-16 lg:py-24">
        <PacePlanner />
      </Container>
    </>
  )
}
