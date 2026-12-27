import { useEffect, useMemo, useState } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { Navigate, useLocation } from 'react-router'
import { blockTitleId } from '../lib/block-title'
import {
  type EntryKind,
  type LessonPage,
  type OutlineEntry,
  type OutlineSection,
  entryPath,
  lessonOutline,
  lessonPages,
} from '../model/lesson-outline'
import { markVisited, useSession } from '../model/lesson-session.store'
import { resumeEntry } from '../model/page-status'
import { LessonLayout } from './layout/LessonLayout'
import { CheatSheetPage } from './pages/CheatSheetPage'
import { GrammarRulePage } from './pages/GrammarRulePage'
import { OverviewPage } from './pages/OverviewPage'
import { PAGE_TITLE_ID } from './pages/PageHeader'
import { SectionPage } from './pages/SectionPage'
import { TestPage } from './pages/TestPage'
import { WarmUpPage } from './pages/WarmUpPage'

interface LessonViewProps {
  lesson: PublicLesson
  pageId: string | undefined
}

// Opening their page is all there is to do with these entries.
const VIEWED_ON_OPEN = new Set<EntryKind>([
  'overview',
  'warm-up',
  'rule',
  'cheat-sheet',
  'words',
  'reading',
])

export function LessonView({ lesson, pageId }: LessonViewProps) {
  const session = useSession(lesson.id)
  const location = useLocation()
  const outline = useMemo(() => lessonOutline(lesson), [lesson])
  const pages = useMemo(() => lessonPages(outline), [outline])
  const page = pages.find(({ id }) => id === pageId)
  const [visibleId, setVisibleId] = useState<string>()

  const hash = decodeURIComponent(location.hash.slice(1))
  const anchor = page?.entries.some(({ id }) => id === hash) ? hash : undefined

  useEffect(() => {
    for (const entry of page?.entries ?? []) {
      if (VIEWED_ON_OPEN.has(entry.kind)) markVisited(lesson.id, entry.id)
    }
  }, [lesson.id, page])

  useEffect(() => {
    // Keyboard and screen reader continue from the new place, not from the old link.
    const block = anchor && document.getElementById(anchor)
    if (anchor && block) {
      block.scrollIntoView({ block: 'start' })
      document
        .getElementById(blockTitleId(anchor))
        ?.focus({ preventScroll: true })
      return
    }
    window.scrollTo({ top: 0 })
    document.getElementById(PAGE_TITLE_ID)?.focus({ preventScroll: true })
  }, [pageId, anchor, location.key])

  if (pageId === undefined) {
    const entry = resumeEntry(outline, lesson, session)
    return <Navigate to={entryPath(lesson.id, outline, entry.id)} replace />
  }
  if (!page) {
    // Exercises used to have pages of their own: /lessons/:lessonId/grammar-2.
    return <Navigate to={entryPath(lesson.id, outline, pageId)} replace />
  }

  const index = pages.indexOf(page)
  const isVisibleHere = page.entries.some(({ id }) => id === visibleId)
  const currentId = (isVisibleHere ? visibleId : anchor) ?? page.entries[0].id

  return (
    <LessonLayout
      lesson={lesson}
      outline={outline}
      session={session}
      currentId={currentId}
      previous={pages[index - 1]}
      next={pages[index + 1]}
    >
      <title>{`${page.title} · ${lesson.title} · EnglishPath`}</title>
      <PageContent
        key={page.id}
        lesson={lesson}
        outline={outline}
        page={page}
        onVisibleBlock={setVisibleId}
      />
    </LessonLayout>
  )
}

interface PageContentProps {
  lesson: PublicLesson
  outline: OutlineSection[]
  page: LessonPage
  onVisibleBlock: (entryId: string) => void
}

function PageContent({
  lesson,
  outline,
  page,
  onVisibleBlock,
}: PageContentProps) {
  if (page.section.isOnePage) {
    return (
      <SectionPage
        lesson={lesson}
        outline={outline}
        page={page}
        onVisibleBlock={onVisibleBlock}
      />
    )
  }

  const [entry] = page.entries
  const eyebrow = eyebrowOf(page.section, entry)
  switch (entry.kind) {
    case 'overview':
      return <OverviewPage lesson={lesson} outline={outline} />
    case 'warm-up':
      return <WarmUpPage lesson={lesson} eyebrow={eyebrow} />
    case 'rule':
      return (
        <GrammarRulePage
          lesson={lesson}
          point={entry.point}
          number={entry.number}
          eyebrow={eyebrow}
        />
      )
    case 'cheat-sheet':
      return <CheatSheetPage lesson={lesson} eyebrow={eyebrow} />
    case 'test':
      return <TestPage lesson={lesson} eyebrow={eyebrow} />
    default:
      return null
  }
}

// "Граматика · Правило 2 з 7"
function eyebrowOf(section: OutlineSection, entry: OutlineEntry): string {
  if (entry.kind !== 'rule') return section.title
  const rules = section.entries.filter(({ kind }) => kind === 'rule')
  return `${section.title} · Правило ${entry.number} з ${rules.length}`
}
