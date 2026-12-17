import { type ReactNode, useState } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { ArrowLeft, ArrowRight, ListTree, X } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/sheet'
import type { OutlinePage, OutlineSection } from '../../model/lesson-outline'
import type { LessonSession } from '../../model/lesson-session.store'
import { lessonProgress } from '../../model/page-status'
import { LessonOutline } from './LessonOutline'

interface LessonLayoutProps {
  lesson: PublicLesson
  outline: OutlineSection[]
  session: LessonSession
  currentId: string
  previous: OutlinePage | undefined
  next: OutlinePage | undefined
  children: ReactNode
}

export function LessonLayout({
  lesson,
  outline,
  session,
  currentId,
  previous,
  next,
  children,
}: LessonLayoutProps) {
  const [isOutlineOpen, setIsOutlineOpen] = useState(false)
  const { done, total } = lessonProgress(outline, lesson, session)
  const outlineProps = { lesson, outline, session, currentId }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-360 items-center gap-3 px-4 sm:px-6">
          <Sheet open={isOutlineOpen} onOpenChange={setIsOutlineOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="min-h-10 px-3 lg:hidden">
                <ListTree aria-hidden />
                <span className="sr-only sm:not-sr-only">План уроку</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle className="px-6 pt-5 text-lg">План уроку</SheetTitle>
              <div className="overflow-y-auto px-3 pb-6">
                <LessonOutline
                  {...outlineProps}
                  onNavigate={() => setIsOutlineOpen(false)}
                />
              </div>
            </SheetContent>
          </Sheet>
          <Link
            to={paths.course(lesson.level)}
            className="hidden items-center gap-2 rounded-md px-2 py-2 font-semibold decoration-sage decoration-2 underline-offset-4 hover:underline lg:flex"
          >
            <ArrowLeft className="size-5" aria-hidden />
            До курсу
          </Link>
          <div className="min-w-0 flex-1 lg:border-l lg:pl-4">
            <p className="text-sm text-sage-strong">
              {lesson.level} · Юніт {lesson.unit} · Урок {lesson.lesson}
            </p>
            <p className="truncate font-serif text-lg font-semibold">
              {lesson.title}
            </p>
          </div>
          <div className="hidden w-56 gap-1.5 sm:grid">
            <p className="text-right text-sm text-sage-strong tabular-nums">
              Зроблено {done} з {total}
            </p>
            <Progress
              value={total === 0 ? 0 : (done * 100) / total}
              aria-label="Прогрес уроку"
            />
          </div>
          <Link
            to={paths.course(lesson.level)}
            aria-label="Вийти з уроку"
            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-accent lg:hidden"
          >
            <X className="size-5" aria-hidden />
          </Link>
        </div>
      </header>

      <div className="mx-auto flex max-w-360">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-75 shrink-0 overflow-y-auto border-r px-3 pb-8 lg:block">
          <LessonOutline {...outlineProps} />
        </aside>
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-192 px-4 pt-8 pb-16 sm:px-8 lg:pt-12">
            {children}
            <Pager lessonId={lesson.id} previous={previous} next={next} />
          </div>
        </main>
      </div>
    </div>
  )
}

function Pager({
  lessonId,
  previous,
  next,
}: {
  lessonId: string
  previous: OutlinePage | undefined
  next: OutlinePage | undefined
}) {
  const linkStyle = 'group grid content-start gap-1 rounded-md py-2'
  const titleStyle =
    'font-serif text-lg font-semibold decoration-sage decoration-2 underline-offset-4 group-hover:underline'

  return (
    <nav
      aria-label="Сусідні пункти"
      className="mt-14 grid gap-4 border-t pt-6 sm:grid-cols-2"
    >
      {previous && (
        <Link to={paths.lesson(lessonId, previous.id)} className={linkStyle}>
          <span className="flex items-center gap-1 text-sm text-sage-strong">
            <ArrowLeft className="size-4" aria-hidden />
            Назад
          </span>
          <span className={titleStyle}>{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link
          to={paths.lesson(lessonId, next.id)}
          className={`${linkStyle} text-right sm:col-start-2`}
        >
          <span className="flex items-center justify-end gap-1 text-sm text-sage-strong">
            Далі
            <ArrowRight className="size-4" aria-hidden />
          </span>
          <span className={titleStyle}>{next.title}</span>
        </Link>
      )}
    </nav>
  )
}
