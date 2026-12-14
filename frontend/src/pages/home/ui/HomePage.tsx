import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Container } from '@/shared/ui/container'
import { HeroTrail } from './HeroTrail'
import { LessonAnatomy } from './LessonAnatomy'
import { LevelPath } from './LevelPath'
import { NextLesson } from './NextLesson'
import { PacePlanner } from './PacePlanner'

export function HomePage() {
  return (
    <>
      <title>EnglishPath — англійська українською від A1 до B2</title>
      <section className="relative isolate overflow-clip">
        <HeroTrail />
        <Container className="grid items-center gap-8 py-10 sm:py-16 lg:min-h-160 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="grid gap-5">
            <h1 className="heading text-4xl sm:text-6xl">
              Завжди знаєш, що вчити далі
            </h1>
            <p className="max-w-[46ch] lg:max-w-[40ch] text-lg text-muted-foreground">
              Курс англійської українською, від A1 до B2. Один урок — одна тема:
              слова, граматика, текст і практика. Набираєш 80% — відкривається
              наступний.
            </p>
          </div>
          <div className="grid gap-3">
            <NextLesson />
            <Button asChild variant="ghost">
              <Link to={paths.words()}>
                Або вчи слова за темами
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </Container>
      </section>
      <Container className="grid gap-20 py-10 sm:py-16 lg:gap-32 lg:py-20">
        <LevelPath />
        <LessonAnatomy />
        <PacePlanner />
      </Container>
    </>
  )
}
