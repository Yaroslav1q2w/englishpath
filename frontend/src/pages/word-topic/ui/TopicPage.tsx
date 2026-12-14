import { Container } from '@/shared/ui/container'
import { Skeleton } from '@/shared/ui/skeleton'
import { TopicHeader } from './TopicHeader'
import { TopicLoader } from './TopicLoader'
import { WordList } from './WordList'

export function TopicPage() {
  return (
    <TopicLoader skeleton={<TopicSkeleton />}>
      {(view) => (
        <Container className="grid gap-12 py-8 sm:py-12 lg:gap-16">
          <title>{`${view.current.name}, ${view.current.level} · EnglishPath`}</title>
          <TopicHeader {...view} />
          <WordList words={view.current.words} />
        </Container>
      )}
    </TopicLoader>
  )
}

function TopicSkeleton() {
  return (
    <Container className="py-8 sm:py-12">
      <div role="status" className="grid gap-12 lg:gap-16">
        <span className="sr-only">Завантаження слів…</span>
        <Skeleton className="h-56 rounded-2xl" />
        <div className="grid gap-4 lg:ml-40">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      </div>
    </Container>
  )
}
