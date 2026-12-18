import { useMemo } from 'react'
import type { PublicLesson } from '@englishpath/domain'
import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config'
import { plural } from '@/shared/lib/plural'
import { useVisibleBlock } from '../../lib/visible-block'
import {
  type ExerciseEntry,
  type LessonPage,
  type OutlineEntry,
  type OutlineSection,
  entryPath,
  nextEntry,
} from '../../model/lesson-outline'
import { useSession } from '../../model/lesson-session.store'
import { setStatus } from '../../model/page-status'
import { DialogueText } from '../blocks/DialogueText'
import { ExerciseBlock } from '../blocks/ExerciseBlock'
import { ReadingText } from '../blocks/ReadingText'
import { WordList } from '../blocks/WordList'
import { PageHeader } from './PageHeader'

const INTRO: Record<string, string> = {
  review: 'Згадай слова й граматику минулого уроку, перш ніж братися за нове.',
  words: 'Спершу нові слова, під ними — вправи, щоб їх закріпити.',
  'grammar-practice':
    'Правило уроку на практиці. Якщо щось забулося, зазирни в шпаргалку.',
  reading: 'Прочитай текст і дай відповіді на питання під ним.',
  dialogue:
    'Спершу послухай діалог і дай відповіді на питання, потім прочитай його текст.',
  practice: 'Слова й граматика уроку разом: склади й переклади речення.',
  extra:
    'Складніші вправи для тих, хто хоче більше. У прогрес уроку вони не входять.',
}

interface SectionPageProps {
  lesson: PublicLesson
  outline: OutlineSection[]
  page: LessonPage
  onVisibleBlock: (entryId: string) => void
}

export function SectionPage({
  lesson,
  outline,
  page,
  onVisibleBlock,
}: SectionPageProps) {
  const { results } = useSession(lesson.id)
  const ids = useMemo(() => page.entries.map(({ id }) => id), [page])
  useVisibleBlock(ids, onVisibleBlock)

  const exercises = page.entries.filter(
    (entry): entry is ExerciseEntry => entry.kind === 'exercise',
  )
  const isListened = exercises.every(
    ({ set }) =>
      set.section !== 'listening' || setStatus(set, results[set.id]) !== 'new',
  )
  const count = plural(exercises.length, 'вправа', 'вправи', 'вправ')

  function renderBlock(entry: OutlineEntry) {
    switch (entry.kind) {
      case 'words':
        return <WordList key={entry.id} lesson={lesson} id={entry.id} />
      case 'reading':
        return <ReadingText key={entry.id} lesson={lesson} id={entry.id} />
      case 'dialogue':
        return (
          <DialogueText
            key={entry.id}
            lesson={lesson}
            id={entry.id}
            isListened={isListened}
          />
        )
      case 'exercise': {
        const next = nextEntry(outline, entry.id)
        return (
          <ExerciseBlock
            key={entry.id}
            lesson={lesson}
            set={entry.set}
            eyebrow={`Вправа ${exercises.indexOf(entry) + 1} з ${exercises.length}`}
            nextPath={next && entryPath(lesson.id, outline, next.id)}
          />
        )
      }
      default:
        return null
    }
  }

  return (
    <div className="grid gap-14">
      <div className="grid gap-4">
        <PageHeader
          eyebrow={page.section.isOptional ? `За бажанням · ${count}` : count}
          title={page.title}
        >
          {INTRO[page.id]}
        </PageHeader>
        {page.id === 'grammar-practice' && (
          <Link
            to={paths.lesson(lesson.id, 'cheat-sheet')}
            className="flex w-fit items-center gap-2 font-semibold text-sage-strong underline-offset-4 hover:underline"
          >
            <BookOpen className="size-5" aria-hidden />
            Шпаргалка з граматики
          </Link>
        )}
      </div>
      {page.entries.map(renderBlock)}
    </div>
  )
}
