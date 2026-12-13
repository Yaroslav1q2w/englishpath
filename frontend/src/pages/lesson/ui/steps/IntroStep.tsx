import type { PublicLesson } from '@englishpath/domain'
import { plural } from '@/shared/lib/plural'
import { Button } from '@/shared/ui/button'
import { allTasks } from '../../model/lesson-steps'

interface IntroStepProps {
  lesson: PublicLesson
  onDone: () => void
}

export function IntroStep({ lesson, onDone }: IntroStepProps) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="grid gap-3">
        <p className="text-sm text-muted-foreground">
          {lesson.level} · Юніт {lesson.unit} · Урок {lesson.lesson}
        </p>
        <h1 className="text-4xl">{lesson.title}</h1>
        <p className="text-lg">{lesson.intro}</p>
        <p className="text-muted-foreground">
          {plural(
            lesson.newWords.length,
            'нове слово',
            'нові слова',
            'нових слів',
          )}
          {' · '}
          {plural(allTasks(lesson).length, 'завдання', 'завдання', 'завдань')}
        </p>
      </div>
      <div className="grid gap-1 rounded-lg bg-secondary p-5">
        <h2 className="text-base">Порада</h2>
        <p>{lesson.studyTip}</p>
      </div>
      <Button className="mt-auto w-full" onClick={onDone}>
        Почати
      </Button>
    </div>
  )
}
