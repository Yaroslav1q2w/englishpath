import { useEffect, useMemo } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { Navigate } from 'react-router'
import { paths } from '@/shared/config'
import {
  type OutlinePage,
  type OutlineSection,
  type PageKind,
  lessonOutline,
  outlinePages,
  sectionOf,
} from '../model/lesson-outline'
import { markVisited, useSession } from '../model/lesson-session.store'
import { resumePage } from '../model/page-status'
import { LessonLayout } from './layout/LessonLayout'
import { CheatSheetPage } from './pages/CheatSheetPage'
import { DialoguePage } from './pages/DialoguePage'
import { GrammarRulePage } from './pages/GrammarRulePage'
import { OverviewPage } from './pages/OverviewPage'
import { PAGE_TITLE_ID } from './pages/PageHeader'
import { PracticeSetPage } from './pages/PracticeSetPage'
import { ReadingPage } from './pages/ReadingPage'
import { TestPage } from './pages/TestPage'
import { WarmUpPage } from './pages/WarmUpPage'
import { WordsPage } from './pages/WordsPage'

interface LessonViewProps {
  lesson: PublicLesson
  pageId: string | undefined
}

// Opening these pages is all there is to do on them.
const VIEWED_ON_OPEN = new Set<PageKind>([
  'overview',
  'warm-up',
  'rule',
  'cheat-sheet',
  'words',
  'reading',
  'dialogue',
])

export function LessonView({ lesson, pageId }: LessonViewProps) {
  const session = useSession(lesson.id)
  const outline = useMemo(() => lessonOutline(lesson), [lesson])
  const pages = useMemo(() => outlinePages(outline), [outline])
  const page = pages.find(({ id }) => id === pageId)

  useEffect(() => {
    if (page && VIEWED_ON_OPEN.has(page.kind)) markVisited(lesson.id, page.id)
  }, [lesson.id, page])

  useEffect(() => {
    // Keyboard and screen reader continue from the new page, not from the old link.
    window.scrollTo({ top: 0 })
    document.getElementById(PAGE_TITLE_ID)?.focus({ preventScroll: true })
  }, [pageId])

  if (pageId === undefined) {
    const target = resumePage(outline, lesson, session)
    return <Navigate to={paths.lesson(lesson.id, target.id)} replace />
  }
  if (!page) {
    return <Navigate to={paths.lesson(lesson.id, 'overview')} replace />
  }

  const index = pages.indexOf(page)
  return (
    <LessonLayout
      lesson={lesson}
      outline={outline}
      session={session}
      currentId={page.id}
      previous={pages[index - 1]}
      next={pages[index + 1]}
    >
      <title>{`${page.title} · ${lesson.title} · EnglishPath`}</title>
      <PageContent
        key={page.id}
        lesson={lesson}
        outline={outline}
        page={page}
        next={pages[index + 1]}
      />
    </LessonLayout>
  )
}

interface PageContentProps {
  lesson: PublicLesson
  outline: OutlineSection[]
  page: OutlinePage
  next: OutlinePage | undefined
}

function PageContent({ lesson, outline, page, next }: PageContentProps) {
  const eyebrow = eyebrowOf(outline, page)

  switch (page.kind) {
    case 'overview':
      return <OverviewPage lesson={lesson} outline={outline} />
    case 'warm-up':
      return <WarmUpPage lesson={lesson} eyebrow={eyebrow} />
    case 'words':
      return <WordsPage lesson={lesson} eyebrow={eyebrow} />
    case 'rule':
      return (
        <GrammarRulePage
          lesson={lesson}
          point={page.point}
          number={page.number}
          eyebrow={eyebrow}
        />
      )
    case 'cheat-sheet':
      return <CheatSheetPage lesson={lesson} eyebrow={eyebrow} />
    case 'reading':
      return <ReadingPage lesson={lesson} eyebrow={eyebrow} />
    case 'dialogue':
      return <DialoguePage lesson={lesson} eyebrow={eyebrow} />
    case 'test':
      return <TestPage lesson={lesson} eyebrow={eyebrow} />
    case 'exercise':
      return (
        <PracticeSetPage
          lesson={lesson}
          set={page.set}
          eyebrow={eyebrow}
          next={next}
        />
      )
  }
}

const NUMBERED: Partial<Record<PageKind, string>> = {
  rule: 'Правило',
  exercise: 'Вправа',
}

// "Граматика · Правило 2 з 7", "Слова · Вправа 1 з 3"
function eyebrowOf(outline: OutlineSection[], page: OutlinePage): string {
  const section = sectionOf(outline, page.id)
  if (!section) return ''
  const noun = NUMBERED[page.kind]
  if (!noun) return section.title
  const siblings = section.pages.filter(({ kind }) => kind === page.kind)
  const number = siblings.indexOf(page) + 1
  return `${section.title} · ${noun} ${number} з ${siblings.length}`
}
