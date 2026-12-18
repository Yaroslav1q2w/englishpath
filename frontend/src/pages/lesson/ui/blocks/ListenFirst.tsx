import type { PublicLesson } from '@englishpath/domain'
import { canSpeak } from '@/shared/lib/speech'
import { ListenButton } from '@/shared/ui/speak-button'
import { spokenLines } from '../../lib/text'

interface ListenFirstProps {
  dialogue: NonNullable<PublicLesson['dialogue']>
}

export function ListenFirst({ dialogue }: ListenFirstProps) {
  return (
    <div className="grid justify-items-start gap-3 border-l-2 border-sage py-1 pl-4">
      <p className="max-w-[60ch]">
        {canSpeak()
          ? `Послухай діалог «${dialogue.title}» і дай відповіді. Слухати можна скільки завгодно разів, а текст діалогу відкриється нижче, коли перевіриш відповіді.`
          : 'Цей браузер не читає текст уголос. Відкрий текст діалогу нижче, прочитай його й повернися до питань.'}
      </p>
      <ListenButton texts={spokenLines(dialogue)}>
        Прослухати діалог
      </ListenButton>
    </div>
  )
}
